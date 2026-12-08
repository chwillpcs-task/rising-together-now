#!/usr/bin/env python3
"""
Pre-flight verification script for Rising Together Now (Production v1).
Verifies exact Provider 2005919671, Messaging 2013071920, Login 2013071924, and LIFF 2013071924-KZTXndl9.
"""
import json
import os
import sys

EXPECTED_PROVIDER = "2005919671"
EXPECTED_MESSAGING = "2013071920"
EXPECTED_LOGIN = "2013071924"
EXPECTED_LIFF = "2013071924-KZTXndl9"
EXPECTED_BASE_URL = "https://chwillpcs-task.github.io/rising-together-now"

def main():
    errors = []
    required_files = [
        "index.html",
        "env.lock.json",
        "active-manifest.json",
        "episodes/ep-01.json",
        "episodes/ep-02.json",
        "line-console/flex-episode-01.json",
        "line-console/flex-teasers-carousel.json",
        "line-console/rich-menu-spec.json"
    ]
    for path in required_files:
        if not os.path.exists(path):
            errors.append(f"Missing required file: {path}")

    if errors:
        print("FAIL:", errors)
        sys.exit(1)

    with open("env.lock.json", "r", encoding="utf-8") as f:
        env = json.load(f)

    if env.get("providerId") != EXPECTED_PROVIDER:
        errors.append(f"Provider ID mismatch: {env.get('providerId')}")
    if env.get("allowedMessagingChannelId") != EXPECTED_MESSAGING:
        errors.append(f"Messaging Channel ID mismatch: {env.get('allowedMessagingChannelId')}")
    if env.get("allowedLoginChannelId") != EXPECTED_LOGIN:
        errors.append(f"Login Channel ID mismatch: {env.get('allowedLoginChannelId')}")
    if env.get("allowedLiffId") != EXPECTED_LIFF:
        errors.append(f"LIFF ID mismatch: {env.get('allowedLiffId')}")
    if env.get("allowedBaseUrl") != EXPECTED_BASE_URL:
        errors.append(f"Base URL mismatch: {env.get('allowedBaseUrl')}")
    if env.get("liffSdkMinVersion", "") < "2.31.1":
        errors.append("LIFF SDK minimum version must be >= 2.31.1")

    for root, _, files in os.walk("."):
        for fn in files:
            if fn.endswith((".html", ".json", ".md")):
                fp = os.path.join(root, fn)
                with open(fp, "r", encoding="utf-8") as fh:
                    text = fh.read()
                if "REPLACE_WITH_" in text:
                    errors.append(f"Unreplaced placeholder found in {fp}")
                if "2005919652" in text or "2012292060" in text:
                    errors.append(f"Legacy ID reference found in {fp}")

    if errors:
        print("VERIFICATION FAILED:")
        for e in errors:
            print(" -", e)
        sys.exit(1)

    print("PASS: Rising Together Now production bundle verified (Provider 2005919671 / LIFF 2013071924-KZTXndl9).")

if __name__ == "__main__":
    main()
