# The clothes test on Serena's iPhone

The baseline for every outfit after the first. Accepted by Serena, December 29, 2026, with the Star Sweater. To repeat it: Test room, choose the outfit, then More → **Clothes test, 25 seconds**, with the same hair (buns).

| | Lavender jumper | Star Sweater |
|---|---|---|
| Putting it on | 2 to 3 ms, already on her | 259 ms the first time, then 161, 190 and 208 |
| Longest frame in the two seconds after | 38 to 39 ms | 124 to 169 ms, one pause at the change |
| Average | 31.2 to 31.6 fps | 28.9 to 30.3 fps |
| Slowest 5% of frames | 36 to 39 ms | 37 to 39 ms |
| Her triangles | 173,749 | 172,889 |
| Memory | 365.0 MB before anything changed | 377.5 MB after the first change, and level through the next seven |

The pause at the change is known and accepted. Draw calls swing between about 119 and 268 whatever she's wearing, so they don't measure an outfit.

The button now says **35 seconds**. The first nine lines are the same test as this one. The lines after them go straight from one outfit to another.

## The report, as copied

```text
Where Stars Hatch · clothes test · game-ac3a48f35e
Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7.5 Mobile/15E148 Safari/604.1
375 × 547 at 2× · hair buns
Before: 63 frames over 2 s, average 31.3 fps, typical frame 33.0 ms, slowest 5% 36.0 ms, worst 38.0 ms, 30.2% of frames slower than 30 fps · draw calls 267, her triangles 173749, memory 365.0 MB
Star Sweater on in 259 ms: 65 frames over 2 s, average 28.9 fps, typical frame 33.0 ms, slowest 5% 37.0 ms, worst 169.0 ms, 35.4% of frames slower than 30 fps · draw calls 119, her triangles 172889, memory 377.5 MB
Lavender jumper on in 2 ms: 63 frames over 2 s, average 31.2 fps, typical frame 33.0 ms, slowest 5% 39.0 ms, worst 39.0 ms, 25.4% of frames slower than 30 fps · draw calls 261, her triangles 173749, memory 377.5 MB
Star Sweater on in 161 ms: 64 frames over 2 s, average 29.6 fps, typical frame 33.0 ms, slowest 5% 39.0 ms, worst 124.0 ms, 28.1% of frames slower than 30 fps · draw calls 268, her triangles 172889, memory 377.5 MB
Lavender jumper on in 3 ms: 64 frames over 2 s, average 31.6 fps, typical frame 33.0 ms, slowest 5% 39.0 ms, worst 38.0 ms, 28.1% of frames slower than 30 fps · draw calls 267, her triangles 173749, memory 377.5 MB
Star Sweater on in 190 ms: 66 frames over 2 s, average 30.3 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 125.0 ms, 30.3% of frames slower than 30 fps · draw calls 268, her triangles 172889, memory 377.5 MB
Lavender jumper on in 2 ms: 63 frames over 2 s, average 31.3 fps, typical frame 33.0 ms, slowest 5% 37.0 ms, worst 38.0 ms, 25.4% of frames slower than 30 fps · draw calls 120, her triangles 173749, memory 377.5 MB
Star Sweater on in 208 ms: 65 frames over 2 s, average 29.4 fps, typical frame 33.0 ms, slowest 5% 38.0 ms, worst 137.0 ms, 40.0% of frames slower than 30 fps · draw calls 268, her triangles 172889, memory 377.5 MB
Lavender jumper on in 2 ms: 63 frames over 2 s, average 31.2 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 38.0 ms, 30.2% of frames slower than 30 fps · draw calls 120, her triangles 173749, memory 377.5 MB
Errors: 0
```

## Blue Jumpsuit · 2.19 Kit 2

Serena approved the Blue Jumpsuit on iPhone Safari. Her Clothes test report follows verbatim.

```text
Where Stars Hatch · clothes test · game-0d1e987f26
Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7.5 Mobile/15E148 Safari/604.1
375 × 547 at 2× · hair buns
Before: 60 frames over 2 s, average 29.7 fps, typical frame 33.0 ms, slowest 5% 39.0 ms, worst 40.0 ms, 45.0% of frames slower than 30 fps · draw calls 126, her triangles 161413, memory 364.4 MB
Blue Jumpsuit on in 88 ms: 64 frames over 2 s, average 30.7 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 71.0 ms, 35.9% of frames slower than 30 fps · draw calls 132, her triangles 142941, memory 371.5 MB
Lavender jumper on in 2 ms: 62 frames over 2 s, average 31.0 fps, typical frame 32.0 ms, slowest 5% 39.0 ms, worst 43.0 ms, 29.0% of frames slower than 30 fps · draw calls 126, her triangles 161413, memory 364.4 MB
Blue Jumpsuit on in 99 ms: 65 frames over 2 s, average 30.7 fps, typical frame 33.0 ms, slowest 5% 38.0 ms, worst 47.0 ms, 38.5% of frames slower than 30 fps · draw calls 319, her triangles 142941, memory 371.5 MB
Lavender jumper on in 2 ms: 59 frames over 2 s, average 29.7 fps, typical frame 33.0 ms, slowest 5% 41.0 ms, worst 78.0 ms, 32.2% of frames slower than 30 fps · draw calls 132, her triangles 161413, memory 364.4 MB
Blue Jumpsuit on in 102 ms: 63 frames over 2 s, average 29.8 fps, typical frame 33.0 ms, slowest 5% 39.0 ms, worst 72.0 ms, 38.1% of frames slower than 30 fps · draw calls 319, her triangles 142941, memory 371.5 MB
Lavender jumper on in 2 ms: 61 frames over 2 s, average 30.5 fps, typical frame 33.0 ms, slowest 5% 39.0 ms, worst 80.0 ms, 32.8% of frames slower than 30 fps · draw calls 132, her triangles 161413, memory 364.4 MB
Blue Jumpsuit on in 96 ms: 65 frames over 2 s, average 30.9 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 81.0 ms, 27.7% of frames slower than 30 fps · draw calls 319, her triangles 142941, memory 371.5 MB
Lavender jumper on in 2 ms: 62 frames over 2 s, average 31.0 fps, typical frame 32.0 ms, slowest 5% 39.0 ms, worst 43.0 ms, 32.3% of frames slower than 30 fps · draw calls 316, her triangles 161413, memory 364.4 MB
Blue Jumpsuit on in 93 ms, straight from Lavender jumper: 66 frames over 2 s, average 31.5 fps, typical frame 31.0 ms, slowest 5% 38.0 ms, worst 55.0 ms, 36.4% of frames slower than 30 fps · draw calls 319, her triangles 142941, memory 371.5 MB
Star Sweater on in 117 ms, straight from Blue Jumpsuit: 64 frames over 2 s, average 30.2 fps, typical frame 33.0 ms, slowest 5% 39.0 ms, worst 70.0 ms, 32.8% of frames slower than 30 fps · draw calls 323, her triangles 160553, memory 376.9 MB
Blue Jumpsuit on in 97 ms, straight from Star Sweater: 64 frames over 2 s, average 30.5 fps, typical frame 33.0 ms, slowest 5% 38.0 ms, worst 58.0 ms, 42.2% of frames slower than 30 fps · draw calls 318, her triangles 142941, memory 371.5 MB
Errors: 0
```

## Green Overalls · 2.19 Kit 3

```text
Where Stars Hatch · clothes test · game-9838414d0f
Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7.5 Mobile/15E148 Safari/604.1
375 × 547 at 2× · hair buns
Before: 62 frames over 2 s, average 31.3 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 43.0 ms, 25.8% of frames slower than 30 fps · draw calls 70, her triangles 173431, memory 368.2 MB
Green Overalls on in 86 ms: 65 frames over 2 s, average 31.0 fps, typical frame 33.0 ms, slowest 5% 37.0 ms, worst 50.0 ms, 27.7% of frames slower than 30 fps · draw calls 202, her triangles 155527, memory 372.6 MB
Lavender jumper on in 2 ms: 62 frames over 2 s, average 31.0 fps, typical frame 33.0 ms, slowest 5% 37.0 ms, worst 46.0 ms, 32.3% of frames slower than 30 fps · draw calls 193, her triangles 173431, memory 368.2 MB
Green Overalls on in 63 ms: 69 frames over 2 s, average 33.1 fps, typical frame 31.0 ms, slowest 5% 37.0 ms, worst 37.0 ms, 17.4% of frames slower than 30 fps · draw calls 76, her triangles 155527, memory 372.6 MB
Lavender jumper on in 4 ms: 62 frames over 2 s, average 30.9 fps, typical frame 32.0 ms, slowest 5% 38.0 ms, worst 42.0 ms, 32.3% of frames slower than 30 fps · draw calls 70, her triangles 173431, memory 368.2 MB
Green Overalls on in 83 ms: 66 frames over 2 s, average 32.0 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 54.0 ms, 27.3% of frames slower than 30 fps · draw calls 76, her triangles 155527, memory 372.6 MB
Lavender jumper on in 2 ms: 64 frames over 2 s, average 31.5 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 38.0 ms, 25.0% of frames slower than 30 fps · draw calls 70, her triangles 173431, memory 368.2 MB
Green Overalls on in 81 ms: 68 frames over 2 s, average 32.6 fps, typical frame 30.0 ms, slowest 5% 38.0 ms, worst 54.0 ms, 22.1% of frames slower than 30 fps · draw calls 76, her triangles 155527, memory 372.6 MB
Lavender jumper on in 3 ms: 63 frames over 2 s, average 31.4 fps, typical frame 31.0 ms, slowest 5% 38.0 ms, worst 46.0 ms, 31.7% of frames slower than 30 fps · draw calls 193, her triangles 173431, memory 368.2 MB
Green Overalls on in 79 ms, straight from Lavender jumper: 67 frames over 2 s, average 32.2 fps, typical frame 31.0 ms, slowest 5% 36.0 ms, worst 51.0 ms, 20.9% of frames slower than 30 fps · draw calls 76, her triangles 155527, memory 372.6 MB
Star Sweater on in 115 ms, straight from Green Overalls: 66 frames over 2 s, average 31.3 fps, typical frame 31.0 ms, slowest 5% 37.0 ms, worst 94.0 ms, 25.8% of frames slower than 30 fps · draw calls 75, her triangles 172571, memory 380.7 MB
Green Overalls on in 88 ms, straight from Star Sweater: 68 frames over 2 s, average 32.3 fps, typical frame 31.0 ms, slowest 5% 38.0 ms, worst 68.0 ms, 25.0% of frames slower than 30 fps · draw calls 76, her triangles 155527, memory 372.6 MB
Blue Jumpsuit on in 102 ms, straight from Green Overalls: 64 frames over 2 s, average 30.7 fps, typical frame 32.0 ms, slowest 5% 38.0 ms, worst 76.0 ms, 26.6% of frames slower than 30 fps · draw calls 76, her triangles 154959, memory 375.2 MB
Green Overalls on in 68 ms, straight from Blue Jumpsuit: 69 frames over 2 s, average 33.4 fps, typical frame 30.0 ms, slowest 5% 37.0 ms, worst 37.0 ms, 24.6% of frames slower than 30 fps · draw calls 202, her triangles 155527, memory 372.6 MB
Errors: 0
```

## Star Hoodie · 2.19 Kit 4

```text
Where Stars Hatch · clothes test · game-3892e604d5
Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7.5 Mobile/15E148 Safari/604.1
375 × 547 at 2× · hair buns
Before: 41 frames over 2 s, average 20.4 fps, typical frame 49.0 ms, slowest 5% 56.0 ms, worst 62.0 ms, 100.0% of frames slower than 30 fps · draw calls 70, her triangles 187219, memory 368.1 MB
Star Hoodie on in 476 ms: 47 frames over 2 s, average 18.9 fps, typical frame 46.0 ms, slowest 5% 111.0 ms, worst 154.0 ms, 100.0% of frames slower than 30 fps · draw calls 194, her triangles 163498, memory 373.0 MB
Lavender jumper on in 5 ms: 43 frames over 2 s, average 21.4 fps, typical frame 47.0 ms, slowest 5% 50.0 ms, worst 57.0 ms, 100.0% of frames slower than 30 fps · draw calls 70, her triangles 187219, memory 368.1 MB
Star Hoodie on in 236 ms: 44 frames over 2 s, average 19.8 fps, typical frame 48.0 ms, slowest 5% 57.0 ms, worst 138.0 ms, 100.0% of frames slower than 30 fps · draw calls 74, her triangles 163498, memory 373.0 MB
Lavender jumper on in 4 ms: 42 frames over 2 s, average 20.7 fps, typical frame 48.0 ms, slowest 5% 51.0 ms, worst 53.0 ms, 100.0% of frames slower than 30 fps · draw calls 70, her triangles 187219, memory 368.1 MB
Star Hoodie on in 257 ms: 43 frames over 2 s, average 19.1 fps, typical frame 50.0 ms, slowest 5% 55.0 ms, worst 147.0 ms, 100.0% of frames slower than 30 fps · draw calls 194, her triangles 163498, memory 373.0 MB
Lavender jumper on in 4 ms: 39 frames over 2 s, average 19.5 fps, typical frame 52.0 ms, slowest 5% 55.0 ms, worst 58.0 ms, 100.0% of frames slower than 30 fps · draw calls 70, her triangles 187219, memory 368.1 MB
Star Hoodie on in 287 ms: 48 frames over 2 s, average 21.1 fps, typical frame 43.0 ms, slowest 5% 79.0 ms, worst 145.0 ms, 100.0% of frames slower than 30 fps · draw calls 74, her triangles 163498, memory 373.0 MB
Lavender jumper on in 4 ms: 47 frames over 2 s, average 23.2 fps, typical frame 42.0 ms, slowest 5% 48.0 ms, worst 66.0 ms, 100.0% of frames slower than 30 fps · draw calls 188, her triangles 187219, memory 368.1 MB
Star Hoodie on in 219 ms, straight from Lavender jumper: 47 frames over 2 s, average 21.3 fps, typical frame 45.0 ms, slowest 5% 49.0 ms, worst 127.0 ms, 100.0% of frames slower than 30 fps · draw calls 74, her triangles 163498, memory 373.0 MB
Star Sweater on in 421 ms, straight from Star Hoodie: 46 frames over 2 s, average 18.9 fps, typical frame 49.0 ms, slowest 5% 64.0 ms, worst 237.0 ms, 100.0% of frames slower than 30 fps · draw calls 75, her triangles 186359, memory 380.6 MB
Star Hoodie on in 179 ms, straight from Star Sweater: 53 frames over 2 s, average 23.9 fps, typical frame 42.0 ms, slowest 5% 55.0 ms, worst 101.0 ms, 73.6% of frames slower than 30 fps · draw calls 194, her triangles 163498, memory 373.0 MB
Blue Jumpsuit on in 186 ms, straight from Star Hoodie: 62 frames over 2 s, average 28.5 fps, typical frame 33.0 ms, slowest 5% 43.0 ms, worst 139.0 ms, 38.7% of frames slower than 30 fps · draw calls 197, her triangles 168747, memory 375.1 MB
Star Hoodie on in 144 ms, straight from Blue Jumpsuit: 59 frames over 2 s, average 27.6 fps, typical frame 35.0 ms, slowest 5% 42.0 ms, worst 108.0 ms, 61.0% of frames slower than 30 fps · draw calls 74, her triangles 163498, memory 373.0 MB
Green Overalls on in 166 ms, straight from Star Hoodie: 62 frames over 2 s, average 28.4 fps, typical frame 34.0 ms, slowest 5% 42.0 ms, worst 103.0 ms, 48.4% of frames slower than 30 fps · draw calls 76, her triangles 169315, memory 372.5 MB
Star Hoodie on in 114 ms, straight from Green Overalls: 63 frames over 2 s, average 29.9 fps, typical frame 32.0 ms, slowest 5% 40.0 ms, worst 75.0 ms, 33.3% of frames slower than 30 fps · draw calls 194, her triangles 163498, memory 373.0 MB
Errors: 0
```
