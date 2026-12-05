import logging
import os
import shutil
import subprocess
from typing import Optional

from app.core.database import SessionLocal
from app.services.hidden_gems import update_or_cycle_hidden_gems

logger = logging.getLogger("epicho.worker")


def compress_reel_video(video_path: str) -> Optional[str]:
    """Compress an uploaded Reel video in-place using ffmpeg when available."""
    if not os.path.exists(video_path) or not shutil.which("ffmpeg"):
        return None
    compressed_path = f"{video_path}.compressed.mp4"
    try:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                video_path,
                "-vcodec",
                "libx264",
                "-crf",
                "28",
                "-preset",
                "fast",
                "-acodec",
                "aac",
                "-movflags",
                "+faststart",
                compressed_path,
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=120,
            check=True,
        )
        os.replace(compressed_path, video_path)
        logger.info("Compressed reel video: %s", video_path)
        return video_path
    except Exception as exc:
        logger.warning("Video compression skipped for %s: %s", video_path, exc)
        if os.path.exists(compressed_path):
            os.remove(compressed_path)
        return None


def run_hidden_gems_job() -> int:
    """Execute scheduled Hidden Gems rotation job."""
    with SessionLocal() as db:
        gems = update_or_cycle_hidden_gems(db, force_cycle=False)
        return len(gems)


if __name__ == "__main__":
    count = run_hidden_gems_job()
    print(f"EpiCho worker cycle complete. Active Hidden Gems: {count}")
