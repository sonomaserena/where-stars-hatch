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

## Golden Pinafore · 2.19 Kit 5

December 30, 2026 · ff575c8e. Serena approves progression with the neck ridge still open (D-179). Lavender started at 13.3 fps versus 20.4 in the Hoodie report. Pinafore took 459–857 ms. The 5,433 ms sweater change is an outlier. Lavender returned to 370.2 MB. The session does not isolate a cause or assign all slowdown to the dress.

```
Where Stars Hatch · clothes test · game-9840f3e2f7
Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7.5 Mobile/15E148 Safari/604.1
375 × 547 at 2× · hair buns
Before: 27 frames over 2 s, average 13.3 fps, typical frame 64.0 ms, slowest 5% 170.0 ms, worst 219.0 ms, 100.0% of frames slower than 30 fps · draw calls 186, her triangles 161413, memory 370.2 MB
Golden Pinafore on in 857 ms: 50 frames over 3 s, average 17.5 fps, typical frame 44.0 ms, slowest 5% 93.0 ms, worst 381.0 ms, 98.0% of frames slower than 30 fps · draw calls 199, her triangles 163418, memory 374.4 MB, exposed skin 6912 triangles, 3029 fibres (18174 triangles)
Lavender jumper on in 11 ms: 46 frames over 2 s, average 22.6 fps, typical frame 44.0 ms, slowest 5% 48.0 ms, worst 51.0 ms, 100.0% of frames slower than 30 fps · draw calls 186, her triangles 161413, memory 370.2 MB
Golden Pinafore on in 682 ms: 50 frames over 3 s, average 18.6 fps, typical frame 47.0 ms, slowest 5% 71.0 ms, worst 329.0 ms, 100.0% of frames slower than 30 fps · draw calls 199, her triangles 163430, memory 374.4 MB, exposed skin 6912 triangles, 3031 fibres (18186 triangles)
Lavender jumper on in 6 ms: 41 frames over 2 s, average 20.4 fps, typical frame 48.0 ms, slowest 5% 57.0 ms, worst 60.0 ms, 100.0% of frames slower than 30 fps · draw calls 68, her triangles 161413, memory 370.2 MB
Golden Pinafore on in 705 ms: 44 frames over 3 s, average 16.1 fps, typical frame 53.0 ms, slowest 5% 72.0 ms, worst 326.0 ms, 100.0% of frames slower than 30 fps · draw calls 77, her triangles 163448, memory 374.4 MB, exposed skin 6912 triangles, 3034 fibres (18204 triangles)
Lavender jumper on in 6 ms: 36 frames over 2 s, average 18.0 fps, typical frame 54.0 ms, slowest 5% 65.0 ms, worst 85.0 ms, 100.0% of frames slower than 30 fps · draw calls 68, her triangles 161413, memory 370.2 MB
Golden Pinafore on in 685 ms: 41 frames over 3 s, average 15.2 fps, typical frame 54.0 ms, slowest 5% 75.0 ms, worst 337.0 ms, 100.0% of frames slower than 30 fps · draw calls 199, her triangles 163436, memory 374.4 MB, exposed skin 6912 triangles, 3032 fibres (18192 triangles)
Lavender jumper on in 7 ms: 35 frames over 2 s, average 17.0 fps, typical frame 58.0 ms, slowest 5% 67.0 ms, worst 67.0 ms, 100.0% of frames slower than 30 fps · draw calls 68, her triangles 161413, memory 370.2 MB
Golden Pinafore on in 548 ms, straight from Lavender jumper: 42 frames over 3 s, average 16.5 fps, typical frame 54.0 ms, slowest 5% 78.0 ms, worst 253.0 ms, 100.0% of frames slower than 30 fps · draw calls 77, her triangles 163418, memory 374.4 MB, exposed skin 6912 triangles, 3029 fibres (18174 triangles)
Star Sweater on in 5433 ms, straight from Golden Pinafore: 38 frames over 7 s, average 5.1 fps, typical frame 57.0 ms, slowest 5% 293.0 ms, worst 4927.0 ms, 100.0% of frames slower than 30 fps · draw calls 73, her triangles 160553, memory 382.7 MB
Golden Pinafore on in 579 ms, straight from Star Sweater: 63 frames over 3 s, average 24.4 fps, typical frame 35.0 ms, slowest 5% 63.0 ms, worst 241.0 ms, 54.0% of frames slower than 30 fps · draw calls 199, her triangles 163448, memory 374.4 MB, exposed skin 6912 triangles, 3034 fibres (18204 triangles)
Blue Jumpsuit on in 418 ms, straight from Golden Pinafore: 62 frames over 2 s, average 25.6 fps, typical frame 37.0 ms, slowest 5% 41.0 ms, worst 170.0 ms, 85.5% of frames slower than 30 fps · draw calls 195, her triangles 142941, memory 377.2 MB
Golden Pinafore on in 505 ms, straight from Blue Jumpsuit: 51 frames over 3 s, average 20.1 fps, typical frame 45.0 ms, slowest 5% 58.0 ms, worst 247.0 ms, 100.0% of frames slower than 30 fps · draw calls 77, her triangles 163418, memory 374.4 MB, exposed skin 6912 triangles, 3029 fibres (18174 triangles)
Green Overalls on in 373 ms, straight from Golden Pinafore: 50 frames over 2 s, average 21.1 fps, typical frame 45.0 ms, slowest 5% 57.0 ms, worst 155.0 ms, 100.0% of frames slower than 30 fps · draw calls 74, her triangles 143509, memory 374.5 MB
Golden Pinafore on in 479 ms, straight from Green Overalls: 45 frames over 3 s, average 18.0 fps, typical frame 50.0 ms, slowest 5% 69.0 ms, worst 232.0 ms, 100.0% of frames slower than 30 fps · draw calls 199, her triangles 163442, memory 374.4 MB, exposed skin 6912 triangles, 3033 fibres (18198 triangles)
Star Hoodie on in 326 ms, straight from Golden Pinafore: 46 frames over 2 s, average 19.7 fps, typical frame 48.0 ms, slowest 5% 56.0 ms, worst 160.0 ms, 100.0% of frames slower than 30 fps · draw calls 192, her triangles 137692, memory 375.1 MB
Golden Pinafore on in 459 ms, straight from Star Hoodie: 42 frames over 2 s, average 17.1 fps, typical frame 54.0 ms, slowest 5% 67.0 ms, worst 218.0 ms, 100.0% of frames slower than 30 fps · draw calls 199, her triangles 163430, memory 374.4 MB, exposed skin 6912 triangles, 3031 fibres (18186 triangles)
Errors: 0
```

## Embroidered Cardigan · 2.19 Kit 6

December 30, 2026, 02:25 PT. Accepted by Serena (D-179). Cardigan took 63–77 ms every time, at 30.6–32.1 fps, with 4.9 MB over lavender. Lavender returned to 363.2 MB each time. The two pauses belong to the sweater (663 ms) and the Hoodie (542 ms). The build is from before the Pinafore's neck repair, so its Pinafore line says nothing about the repaired neck.

```
Where Stars Hatch · clothes test · game-113854cf1f
Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7.5 Mobile/15E148 Safari/604.1
375 × 547 at 2× · hair buns
Before: 61 frames over 2 s, average 30.4 fps, typical frame 32.0 ms, slowest 5% 39.0 ms, worst 74.0 ms, 29.5% of frames slower than 30 fps · draw calls 281, her triangles 160639, memory 363.2 MB
Embroidered Cardigan on in 77 ms: 65 frames over 2 s, average 31.3 fps, typical frame 32.0 ms, slowest 5% 38.0 ms, worst 49.0 ms, 36.9% of frames slower than 30 fps · draw calls 124, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Lavender jumper on in 2 ms: 61 frames over 2 s, average 30.7 fps, typical frame 33.0 ms, slowest 5% 36.0 ms, worst 57.0 ms, 39.3% of frames slower than 30 fps · draw calls 275, her triangles 160639, memory 363.2 MB
Embroidered Cardigan on in 72 ms: 64 frames over 2 s, average 30.6 fps, typical frame 33.0 ms, slowest 5% 36.0 ms, worst 60.0 ms, 39.1% of frames slower than 30 fps · draw calls 294, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Lavender jumper on in 1 ms: 63 frames over 2 s, average 31.6 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 37.0 ms, 33.3% of frames slower than 30 fps · draw calls 109, her triangles 160639, memory 363.2 MB
Embroidered Cardigan on in 66 ms: 64 frames over 2 s, average 30.9 fps, typical frame 33.0 ms, slowest 5% 37.0 ms, worst 52.0 ms, 35.9% of frames slower than 30 fps · draw calls 121, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Lavender jumper on in 3 ms: 63 frames over 2 s, average 31.3 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 39.0 ms, 31.7% of frames slower than 30 fps · draw calls 271, her triangles 160639, memory 363.2 MB
Embroidered Cardigan on in 66 ms: 64 frames over 2 s, average 31.2 fps, typical frame 33.0 ms, slowest 5% 37.0 ms, worst 45.0 ms, 35.9% of frames slower than 30 fps · draw calls 288, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Lavender jumper on in 2 ms: 63 frames over 2 s, average 31.3 fps, typical frame 33.0 ms, slowest 5% 37.0 ms, worst 37.0 ms, 34.9% of frames slower than 30 fps · draw calls 109, her triangles 160639, memory 363.2 MB
Embroidered Cardigan on in 69 ms, straight from Lavender jumper: 64 frames over 2 s, average 31.0 fps, typical frame 33.0 ms, slowest 5% 37.0 ms, worst 44.0 ms, 34.4% of frames slower than 30 fps · draw calls 123, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Star Sweater on in 663 ms, straight from Embroidered Cardigan: 66 frames over 3 s, average 24.8 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 568.0 ms, 28.8% of frames slower than 30 fps · draw calls 115, her triangles 159779, memory 375.7 MB
Embroidered Cardigan on in 77 ms, straight from Star Sweater: 67 frames over 2 s, average 32.1 fps, typical frame 31.0 ms, slowest 5% 39.0 ms, worst 45.0 ms, 23.9% of frames slower than 30 fps · draw calls 293, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Blue Jumpsuit on in 98 ms, straight from Embroidered Cardigan: 67 frames over 2 s, average 31.8 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 63.0 ms, 26.9% of frames slower than 30 fps · draw calls 116, her triangles 142167, memory 370.2 MB
Embroidered Cardigan on in 63 ms, straight from Blue Jumpsuit: 65 frames over 2 s, average 31.4 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 44.0 ms, 36.9% of frames slower than 30 fps · draw calls 293, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Green Overalls on in 95 ms, straight from Embroidered Cardigan: 66 frames over 2 s, average 31.5 fps, typical frame 31.0 ms, slowest 5% 36.0 ms, worst 60.0 ms, 30.3% of frames slower than 30 fps · draw calls 283, her triangles 142735, memory 367.6 MB
Embroidered Cardigan on in 67 ms, straight from Green Overalls: 66 frames over 2 s, average 32.0 fps, typical frame 31.0 ms, slowest 5% 37.0 ms, worst 42.0 ms, 25.8% of frames slower than 30 fps · draw calls 293, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Star Hoodie on in 542 ms, straight from Embroidered Cardigan: 66 frames over 3 s, average 25.9 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 482.0 ms, 27.3% of frames slower than 30 fps · draw calls 280, her triangles 136918, memory 368.1 MB
Embroidered Cardigan on in 65 ms, straight from Star Hoodie: 65 frames over 2 s, average 31.8 fps, typical frame 31.0 ms, slowest 5% 37.0 ms, worst 41.0 ms, 27.7% of frames slower than 30 fps · draw calls 123, her triangles 148497, memory 368.1 MB, exposed skin 1152 triangles, 549 fibres (3294 triangles)
Golden Pinafore on in 85 ms, straight from Embroidered Cardigan: 66 frames over 2 s, average 31.2 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 45.0 ms, 31.8% of frames slower than 30 fps · draw calls 119, her triangles 162608, memory 367.4 MB, exposed skin 6912 triangles, 3023 fibres (18138 triangles)
Embroidered Cardigan on in 65 ms, straight from Golden Pinafore: 66 frames over 2 s, average 31.7 fps, typical frame 32.0 ms, slowest 5% 37.0 ms, worst 46.0 ms, 35.4% of frames slower than 30 fps · draw calls 293, her triangles 148503, memory 368.1 MB, exposed skin 1152 triangles, 550 fibres (3300 triangles)
Errors: 0
```

## Golden Pinafore neck repair · 2.19 Kit 5

Serena, December 30, 2026, 02:42 PT, iPhone Safari (game-ae2a127ff1): “the new pinafore is approved, neckline fixed.” (Crosswalk #pnu6wa, D-179.)

Pinafore changes took 90–154 ms at 29.6–33.2 fps, with 381.6 MB retained, 4.2 MB above settled lavender (377.4 MB), and zero errors. The earlier phone run was slower even in lavender (13.3 fps versus 31.3 fps before this run), so the overall improvement cannot be attributed to the repair alone. Direct changes from Pinafore to Star Sweater (1,275 ms), Star Hoodie (732 ms) and Embroidered Cardigan (550 ms) are deferred load observations. Peak process memory remains unknown.

```
Where Stars Hatch · clothes test · game-ae2a127ff1
Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7.5 Mobile/15E148 Safari/604.1
375 × 547 at 2× · hair buns
Before: 63 frames over 2 s, average 31.3 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 37.0 ms, 22.2% of frames slower than 30 fps · draw calls 91, her triangles 161395, memory 377.4 MB
Golden Pinafore on in 118 ms: 64 frames over 2 s, average 30.4 fps, typical frame 32.0 ms, slowest 5% 41.0 ms, worst 72.0 ms, 28.1% of frames slower than 30 fps · draw calls 100, her triangles 163412, memory 381.6 MB, exposed skin 6912 triangles, 3031 fibres (18186 triangles)
Lavender jumper on in 2 ms: 65 frames over 2 s, average 32.0 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 38.0 ms, 21.5% of frames slower than 30 fps · draw calls 226, her triangles 161395, memory 377.4 MB
Golden Pinafore on in 112 ms: 68 frames over 2 s, average 32.1 fps, typical frame 31.0 ms, slowest 5% 36.0 ms, worst 67.0 ms, 20.6% of frames slower than 30 fps · draw calls 239, her triangles 163418, memory 381.6 MB, exposed skin 6912 triangles, 3032 fibres (18192 triangles)
Lavender jumper on in 2 ms: 62 frames over 2 s, average 31.2 fps, typical frame 33.0 ms, slowest 5% 36.0 ms, worst 36.0 ms, 29.0% of frames slower than 30 fps · draw calls 226, her triangles 161395, memory 377.4 MB
Golden Pinafore on in 116 ms: 66 frames over 2 s, average 31.1 fps, typical frame 33.0 ms, slowest 5% 36.0 ms, worst 45.0 ms, 28.8% of frames slower than 30 fps · draw calls 239, her triangles 163418, memory 381.6 MB, exposed skin 6912 triangles, 3032 fibres (18192 triangles)
Lavender jumper on in 3 ms: 65 frames over 2 s, average 32.1 fps, typical frame 31.0 ms, slowest 5% 37.0 ms, worst 41.0 ms, 26.2% of frames slower than 30 fps · draw calls 91, her triangles 161395, memory 377.4 MB
Golden Pinafore on in 154 ms: 66 frames over 2 s, average 31.0 fps, typical frame 31.0 ms, slowest 5% 39.0 ms, worst 72.0 ms, 28.8% of frames slower than 30 fps · draw calls 100, her triangles 163418, memory 381.6 MB, exposed skin 6912 triangles, 3032 fibres (18192 triangles)
Lavender jumper on in 3 ms: 64 frames over 2 s, average 31.9 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 38.0 ms, 21.9% of frames slower than 30 fps · draw calls 91, her triangles 161395, memory 377.4 MB
Golden Pinafore on in 100 ms, straight from Lavender jumper: 66 frames over 2 s, average 31.2 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 67.0 ms, 28.8% of frames slower than 30 fps · draw calls 100, her triangles 163418, memory 381.6 MB, exposed skin 6912 triangles, 3032 fibres (18192 triangles)
Star Sweater on in 1275 ms, straight from Golden Pinafore: 65 frames over 3 s, average 19.8 fps, typical frame 33.0 ms, slowest 5% 40.0 ms, worst 1153.0 ms, 32.3% of frames slower than 30 fps · draw calls 233, her triangles 160535, memory 389.9 MB
Golden Pinafore on in 136 ms, straight from Star Sweater: 71 frames over 2 s, average 33.2 fps, typical frame 29.0 ms, slowest 5% 37.0 ms, worst 70.0 ms, 14.1% of frames slower than 30 fps · draw calls 100, her triangles 163418, memory 381.6 MB, exposed skin 6912 triangles, 3032 fibres (18192 triangles)
Blue Jumpsuit on in 115 ms, straight from Golden Pinafore: 67 frames over 2 s, average 31.6 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 69.0 ms, 23.9% of frames slower than 30 fps · draw calls 235, her triangles 142923, memory 384.4 MB
Golden Pinafore on in 116 ms, straight from Blue Jumpsuit: 65 frames over 2 s, average 30.5 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 78.0 ms, 24.6% of frames slower than 30 fps · draw calls 100, her triangles 163412, memory 381.6 MB, exposed skin 6912 triangles, 3031 fibres (18186 triangles)
Green Overalls on in 84 ms, straight from Golden Pinafore: 64 frames over 2 s, average 30.7 fps, typical frame 33.0 ms, slowest 5% 36.0 ms, worst 57.0 ms, 28.1% of frames slower than 30 fps · draw calls 97, her triangles 143491, memory 381.8 MB
Golden Pinafore on in 135 ms, straight from Green Overalls: 63 frames over 2 s, average 29.6 fps, typical frame 33.0 ms, slowest 5% 39.0 ms, worst 95.0 ms, 38.1% of frames slower than 30 fps · draw calls 239, her triangles 163406, memory 381.6 MB, exposed skin 6912 triangles, 3030 fibres (18180 triangles)
Star Hoodie on in 732 ms, straight from Golden Pinafore: 67 frames over 3 s, average 24.4 fps, typical frame 32.0 ms, slowest 5% 40.0 ms, worst 638.0 ms, 28.4% of frames slower than 30 fps · draw calls 95, her triangles 137674, memory 382.3 MB
Golden Pinafore on in 90 ms, straight from Star Hoodie: 67 frames over 2 s, average 32.1 fps, typical frame 31.0 ms, slowest 5% 37.0 ms, worst 54.0 ms, 29.9% of frames slower than 30 fps · draw calls 239, her triangles 163394, memory 381.6 MB, exposed skin 6912 triangles, 3028 fibres (18168 triangles)
Embroidered Cardigan on in 550 ms, straight from Golden Pinafore: 67 frames over 3 s, average 26.2 fps, typical frame 31.0 ms, slowest 5% 37.0 ms, worst 490.0 ms, 25.4% of frames slower than 30 fps · draw calls 104, her triangles 149265, memory 382.3 MB, exposed skin 1152 triangles, 551 fibres (3306 triangles)
Golden Pinafore on in 90 ms, straight from Embroidered Cardigan: 67 frames over 2 s, average 32.3 fps, typical frame 32.0 ms, slowest 5% 36.0 ms, worst 55.0 ms, 28.4% of frames slower than 30 fps · draw calls 239, her triangles 163400, memory 381.6 MB, exposed skin 6912 triangles, 3029 fibres (18174 triangles)
Errors: 0
```
