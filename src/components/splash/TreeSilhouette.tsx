"use client";

interface TreeSilhouetteProps {
  className?: string;
  style?: React.CSSProperties;
}

/* Japanese ink-style gnarled tree — right-side placement.
   The main perch branch (data-perch) runs horizontally leftward
   at roughly 55% height in this viewBox (y ≈ 495 / 900). */
export default function TreeSilhouette({ className, style }: TreeSilhouetteProps) {
  return (
    <svg
      style={style}
      viewBox="0 0 580 900"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMaxYMax meet"
    >
      {/* ── Trunk ─────────────────────────────────────────────── */}
      <path
        d="M 295 900 C 290 820 300 750 292 680 C 286 625 278 590 282 540
           C 285 505 290 480 284 448 C 279 420 272 395 278 360
           C 282 335 288 310 282 275 C 277 248 270 225 275 195"
        stroke="#080307"
        strokeWidth="40"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* ── Main branch left (upper) ───────────────────────────── */}
      <path
        d="M 280 360 C 245 342 210 318 172 298 C 148 285 120 270 88 252
           C 68 241 50 232 28 220"
        stroke="#080307"
        strokeWidth="14"
        strokeLinecap="round"
      />

      {/* ── Perch branch (crow lands here) — goes LEFT ────────── */}
      <path
        data-perch="true"
        d="M 282 495 C 248 482 215 470 180 460 C 150 452 118 445 85 438
           C 60 433 38 428 12 424"
        stroke="#080307"
        strokeWidth="18"
        strokeLinecap="round"
      />

      {/* ── Branch right (mid) ────────────────────────────────── */}
      <path
        d="M 284 448 C 318 432 352 418 385 405 C 412 394 440 384 468 372
           C 490 363 510 356 535 348"
        stroke="#080307"
        strokeWidth="12"
        strokeLinecap="round"
      />

      {/* ── Branch upper right ────────────────────────────────── */}
      <path
        d="M 278 310 C 310 290 340 268 372 248 C 396 232 420 218 448 202"
        stroke="#080307"
        strokeWidth="9"
        strokeLinecap="round"
      />

      {/* ── Branch upper left high ────────────────────────────── */}
      <path
        d="M 275 275 C 242 252 210 228 180 205 C 158 187 138 172 110 150"
        stroke="#080307"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* ── Twigs: left branch ────────────────────────────────── */}
      <path
        d="M 172 298 C 160 280 148 265 132 245
           M 145 284 C 132 268 120 252 104 234
           M 108 260 C 95 244 82 230 66 215"
        stroke="#080307"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* ── Twigs: perch branch ───────────────────────────────── */}
      <path
        d="M 180 460 C 175 444 172 430 168 414
           M 140 452 C 136 436 134 420 130 405
           M 100 442 C 97 426 95 412 93 396
           M 55 434 C 52 418 50 404 48 388"
        stroke="#080307"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* ── Twigs: right branch ───────────────────────────────── */}
      <path
        d="M 385 405 C 390 388 395 374 400 358
           M 420 392 C 425 375 430 360 434 344
           M 455 378 C 460 362 464 348 468 332"
        stroke="#080307"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* ── Twigs: upper branches ─────────────────────────────── */}
      <path
        d="M 372 248 C 380 230 386 215 392 198
           M 340 268 C 347 250 352 234 357 218
           M 180 205 C 172 188 165 173 158 156
           M 152 215 C 144 198 138 182 132 166"
        stroke="#080307"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* ── Fine end-twigs ────────────────────────────────────── */}
      <path
        d="M 28 220 C 18 208 10 198 4 186
           M 88 252 C 78 240 70 228 62 215
           M 448 202 C 456 186 462 172 468 158
           M 420 218 C 428 202 435 188 440 173
           M 110 150 C 102 135 95 122 88 108
           M 132 165 C 124 150 116 137 110 123"
        stroke="#080307"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
