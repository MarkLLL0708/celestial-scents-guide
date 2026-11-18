# Palm reading: accurate lines + Master voice

## 1. Lines sit on the real creases (Direction A)
- Camera/upload screen shows a gold palm outline guide: "Đặt lòng bàn tay vào khung, ngón tay xoè, đủ sáng".
- The scanner reports which hand (left/right) and the palm's outline box; lines are drawn relative to that box, mirrored for the right hand.
- Tighter tracing instructions: 6–8 points per line sitting exactly inside the dark groove, and a second self-check pass that moves points onto the crease.
- A line drawn with low confidence is hidden instead of shown off-target; only well-matched lines glow fully.

## 2. Precision anchors (Direction B)
- Glowing pulse reticles on the real palm points: Gò Kim Tinh, the Tâm Đạo/Trí Đạo fork, Cung Tốn, Cung Ly — placed from the scanner's detected positions.
- Each line tab shows a depth badge (Sâu / Vừa / Mờ) taken from the observation.
- The scan animation uses the detected anchors instead of fixed positions.

## 3. Reading in the Tử Vi Master voice
- Rewrite all 31 rule texts (Vietnamese and English) in the same blunt, authoritative tone as the Tử Vi readings: one hard verdict, the concrete situation where it shows, one rule to live by.
- Same structure: Bản Tướng Cốt Cách, Trí Đạo & Định Mệnh, Tâm Đạo, Điểm Cần Phòng.
- Readings stay fixed by the rules (same photo = same reading); no AI-written text, no refund promises.

## Technical details
- scan.server.ts: add `hand`, `palmBox`, `anchors` and `depth` to the observation JSON; stricter trace prompt.
- traces.ts: clean new fields, hide low-confidence traces, tests updated.
- palm.tsx: capture guide overlay, reticles from anchors, depth badges.
- rules.ts: rewritten short/text copy; existing palm tests rerun.
- Cached scans keep working; old caches without anchors fall back to lines only.
