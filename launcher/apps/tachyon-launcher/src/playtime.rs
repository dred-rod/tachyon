//! Local launcher statistics. Never part of Config, profiles or process diagnostics.
use std::{
    fs::{self, File},
    io::{ErrorKind, Read},
    path::{Path, PathBuf},
    time::{Duration, Instant},
};

use anyhow::{Result, ensure};
use serde::{Deserialize, Serialize};

const FILE: &str = "playtime.json";
const VERSION: u64 = 1;

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct Record {
    version: u64,
    total_seconds: u64,
    last_session_seconds: u64,
}

impl Record {
    fn empty() -> Self {
        Self { version: VERSION, total_seconds: 0, last_session_seconds: 0 }
    }

    fn save(&self, path: &Path) -> Result<()> {
        let tmp = path.with_file_name("playtime.json.tmp");
        fs::write(&tmp, serde_json::to_vec(self)?)?;
        if let Err(error) = fs::rename(&tmp, path) {
            let _ = fs::remove_file(&tmp);
            return Err(error.into());
        }
        Ok(())
    }
}

// Only a play session or an exclusive reset may quarantine malformed data.
// A read failure (e.g. a sharing violation) is never evidence of corruption.
fn load(path: &Path, recover: bool) -> Result<Option<Record>> {
    let file = match File::open(path) {
        Ok(file) => file,
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(Some(Record::empty())),
        Err(error) => return Err(error.into()),
    };
    let mut bytes = Vec::new();
    file.take(65537).read_to_end(&mut bytes)?;
    if bytes.len() > 65536 {
        return Ok(None);
    }
    if let Ok(value) = serde_json::from_slice::<serde_json::Value>(&bytes) {
        // Check the version before trying to interpret a potentially different schema.
        if value["version"].as_u64().is_some_and(|v| v > VERSION) {
            return Ok(None);
        }
        if let Ok(record) = serde_json::from_value::<Record>(value)
            && record.version == VERSION
            && record.last_session_seconds <= record.total_seconds
        {
            return Ok(Some(record));
        }
    }
    if !recover {
        return Ok(None);
    }
    fs::rename(path, path.with_extension("json.bad"))?;
    Ok(Some(Record::empty()))
}

pub(crate) fn playtime_seconds(root: &Path) -> Option<u64> {
    load(&root.join(FILE), false).ok().flatten().map(|record| record.total_seconds)
}

pub(crate) fn reset(root: &Path) -> Result<()> {
    let path = root.join(FILE);
    ensure!(load(&path, true)?.is_some(), "Unsupported playtime file");
    Record::empty().save(&path)
}

pub(crate) struct Session {
    path: PathBuf,
    initial: u64,
    last: Option<Instant>,
    elapsed: Duration,
    next_save: u64,
}

impl Session {
    pub(crate) fn start(root: &Path, now: Instant) -> Option<Self> {
        let path = root.join(FILE);
        let initial = load(&path, true).ok()??.total_seconds;
        Some(Self {
            path,
            initial,
            last: Some(now),
            elapsed: Duration::ZERO,
            next_save: 60,
        })
    }

    /// Returns the persisted total only after a successful checkpoint. A failed
    /// write is retried with the full elapsed time next minute or on the final poll.
    pub(crate) fn observe(&mut self, now: Instant, finished: bool) -> Option<u64> {
        let previous = self.last?;
        self.last = (!finished).then_some(now);
        let step = now.saturating_duration_since(previous);
        if step <= Duration::from_secs(30) {
            self.elapsed += step;
        }
        let seconds = self.elapsed.as_secs();
        if !finished && seconds < self.next_save {
            return None;
        }
        self.next_save = seconds + 60;
        let record = Record {
            version: VERSION,
            total_seconds: self.initial.saturating_add(seconds),
            last_session_seconds: seconds,
        };
        record.save(&self.path).ok()?;
        Some(record.total_seconds)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Scratch(PathBuf);

    impl Scratch {
        fn new(tag: &str) -> Self {
            let path = std::env::temp_dir().join(format!("tachyon-playtime-{}-{tag}", std::process::id()));
            let _ = fs::remove_dir_all(&path);
            fs::create_dir_all(&path).unwrap();
            Self(path)
        }
    }

    impl Drop for Scratch {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    fn record(base: &Path) -> Record {
        load(&base.join(FILE), false).unwrap().unwrap()
    }

    #[test]
    fn checkpoint_survives_launcher_loss_and_exit_adds_only_the_remainder() {
        let scratch = Scratch::new("checkpoint");
        let base = scratch.0.as_path();
        let start = Instant::now();
        let at = |ms| start + Duration::from_millis(ms);
        let mut session = Session::start(base, start).unwrap();
        for ms in [29500, 59000, 59999] {
            assert_eq!(session.observe(at(ms), false), None);
        }
        assert!(!base.join(FILE).exists());
        assert_eq!(session.observe(at(60000), false), Some(60));
        assert_eq!(record(base).total_seconds, 60);
        assert_eq!(session.observe(at(65500), true), Some(65));
        assert_eq!(record(base).total_seconds, 65);

        let mut second = Session::start(base, start).unwrap();
        for seconds in [30, 60, 85] {
            second.observe(start + Duration::from_secs(seconds), false);
        }
        drop(second); // Simulate losing the launcher before the final poll.
        let saved = record(base);
        assert_eq!((saved.total_seconds, saved.last_session_seconds), (125, 60));
        assert_eq!(playtime_seconds(base), Some(125));
        assert!(!base.join("launcher-config.json").exists());
    }

    #[test]
    fn long_poll_gaps_are_ignored_and_the_final_poll_flushes_the_remainder() {
        let scratch = Scratch::new("gap");
        let base = scratch.0.as_path();
        let start = Instant::now();
        let at = |s| start + Duration::from_secs(s);
        let mut session = Session::start(base, start).unwrap();
        assert_eq!(session.observe(at(20), false), None);
        assert_eq!(session.observe(at(7220), false), None, "sleep/suspend gap must not count");
        assert_eq!(session.observe(at(7233), true), Some(33));
        let saved = record(base);
        assert_eq!((saved.total_seconds, saved.last_session_seconds), (33, 33));
        assert_eq!(session.observe(at(7240), false), None, "finished sessions do not keep counting");
    }

    #[test]
    fn damaged_data_is_left_alone_for_reads_and_quarantined_by_a_play_session() {
        let scratch = Scratch::new("damaged");
        let base = scratch.0.as_path();
        let path = base.join(FILE);
        fs::write(&path, b"{").unwrap();
        assert_eq!(playtime_seconds(base), None);
        assert_eq!(fs::read(&path).unwrap(), b"{");
        let session = Session::start(base, Instant::now()).unwrap();
        assert_eq!(session.initial, 0);
        assert_eq!(fs::read(base.join("playtime.json.bad")).unwrap(), b"{");
        assert!(!path.exists());
    }

    #[test]
    fn future_schema_is_hidden_and_untouched_even_on_reset() {
        let scratch = Scratch::new("future");
        let base = scratch.0.as_path();
        let path = base.join(FILE);
        let data = br#"{"version":2,"different":true}"#;
        fs::write(&path, data).unwrap();
        assert_eq!(playtime_seconds(base), None);
        assert!(Session::start(base, Instant::now()).is_none());
        assert!(reset(base).is_err());
        assert_eq!(fs::read(path).unwrap(), data);
    }

    #[test]
    fn resetting_one_launcher_base_does_not_affect_another() {
        let portable = Scratch::new("portable");
        let installed = Scratch::new("installed");
        for base in [portable.0.as_path(), installed.0.as_path()] {
            let start = Instant::now();
            let mut session = Session::start(base, start).unwrap();
            assert_eq!(session.observe(start + Duration::from_secs(12), true), Some(12));
        }
        reset(portable.0.as_path()).unwrap();
        assert_eq!(playtime_seconds(portable.0.as_path()), Some(0));
        assert_eq!(playtime_seconds(installed.0.as_path()), Some(12));
    }

    #[test]
    fn a_started_session_persists_its_initial_total_after_a_failed_read() {
        let scratch = Scratch::new("read-failure");
        let base = scratch.0.as_path();
        assert_eq!(playtime_seconds(base), Some(0), "a missing file means a fresh counter");
        let start = Instant::now();
        let mut session = Session::start(base, start).unwrap();
        assert_eq!(session.observe(start + Duration::from_secs(1), true), Some(1));
        assert_eq!(playtime_seconds(base), Some(1));
    }
}
