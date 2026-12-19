# 极客鸟官网插画

本版五张插画均由 OpenAI 内置图像生成工具（image_gen）生成，随后导出为 WebP。网页的[蓝燕子标志](../assets/logo.svg)用 SVG 单独绘制，与首页衔着螺丝刀的燕子呼应。标题和按钮由 HTML 排版。

| 文件 | 尺寸 | 用法 |
| --- | --- | --- |
| [sky-workshop.webp](../assets/images/sky-workshop.webp) | 1921 × 819 | 首页电脑与燕子全景。宽屏在左侧天空排字，窄屏将文字移到图上方并保留插画右侧。 |
| [night-workshop.webp](../assets/images/night-workshop.webp) | 1921 × 819 | 夜间模式的首页全景和后台预览。 |
| [night-volunteers.webp](../assets/images/night-volunteers.webp) | 1536 × 1024 | 夜间的团队介绍和预约准备页。 |
| [equipment.webp](../assets/images/equipment.webp) | 1536 × 1024 | 透明图集。每格 512 像素见方，依次为显示器、风扇、路由器、移动硬盘、内存和工具箱。 |
| [volunteers.webp](../assets/images/volunteers.webp) | 1536 × 1024 | 首页团队介绍和预约准备页。人物是创作的插画角色。 |

网页资源清单位于 [scripts/release.py](../scripts/release.py)。更换主图时同步检查分享图片、管理预览和样式表，更换图集时保持三列两行的排列。历史设计稿与旧图片质量记录见 [design](../design/) 和 [image-quality.md](image-quality.md)。

## 首页全景

```text
Use case: illustration-story. Create one full-bleed ultra-wide panoramic editorial illustration, aspect ratio 2.35:1, for a Chinese volunteer computer repair collective. Artwork only. NO WORDS, NO LETTERS, NO NUMBERS anywhere, NO WEB INTERFACE.

A wonderfully crisp, breezy, sunny late spring day. On the RIGHT half, a large charming plump blue and white swallow with deep ink navy wings, an expressive glossy black eye and tiny yellow feet, in profile facing left, perched atop the screen edge of an open blue-silver laptop. A tiny orange-handled precision screwdriver held horizontally in its beak is the focal visual joke. The bird is clearly drawn and iconic, with a beautiful long forked dark blue tail sweeping up to the right, vivid cobalt head and clean cream-white belly. It has no clothes or glasses. The bird feels curious and capable. The laptop is a beautifully drawn THREE QUARTER FRONT view facing left, with a detailed keyboard without letters, trackpad, and a glossy rich dark blue screen reflecting big white clouds, blue sky. On a pale soft warm wood desk underneath, a vivid yellow-handled screwdriver and a couple small screws in the foreground, a second small green circuit board slanted across the desk, and at the FAR RIGHT a little leafy green plant in a simple off-white ceramic flower pot. Physically plausible perspective, charming shadows. The desk enters from the right and bottom and occupies only the lower right corner of the canvas.

Background across the entire composition: vast happy pastel pale azure blue sky, some luminous white billowing summery cumulus clouds gathered behind the laptop and especially towards the right, distant sunlit teal green hillside with a few tiny modern cream campus buildings and trees visible along the bottom edge. A few tiny bird silhouettes flying high in the distance. Small leaves rise into the frame at the far left lower corner, a delicate leafy branch frames only the extreme upper right. Mood like a fresh clear morning, delightful, light, welcoming. Rich deep blue outlines of varied weights, elegant clean hand drawn editorial illustration meets Japanese animation background painting, characterful, confident, crisp two-tone cel shading with a hint of fine printed texture. Vibrant cobalt blues, sky blue and leaf greens with small sunflower yellow accents. Rich details, harmonious confident shapes. No photorealism, no 3D.

CRITICAL LAYOUT: leave the entire LEFT 46% as serene very pale blue OPEN SKY, almost empty, reserved for typography to be added separately later. All objects and the bird must be clustered on the RIGHT. Eyeline of the bird at x=76%, y=24%. The main subject group is large and visually striking, reaching from about 13% to 93% of the canvas height. Laptop spans x=52% to 86%, base fully visible. Wide horizontal framing, head and tail entirely within the frame with breathing room above the bird. Keep the desk edge on the right half, tapering down towards the bottom at center. On the left hills and tiny distant buildings only in bottom 12% of frame. Sky all the way to every top corner. No gradient white fades, no artificial frame, no logo or brand, no text or UI elements.
```

## 维修设备图集

```text
Use case: illustration-story. Make a transparent production sprite sheet of SIX illustrated computer repair icons, arranged in a strict regular grid of 3 equal columns and 2 equal rows. Landscape canvas 3:2, no text, no background or plate, no grid lines, no label, no stickers. Centers at 16.67%, 50%, 83.33% across and 25% and 75% down. Each icon group fully isolated, same visual size, contained inside the central 78 percent of its own equal square cell, generous clear gutter on all sides. Subtle small grounding shadows are welcome, no other decorations.
These are individual high-quality illustrated objects from a bright, delightful modern Japanese illustrated tech manual, for a friendly computer repair website. Medium dark navy outlines, confident hand-inked contours, cel shading, precise white highlights, clean silhouettes, a few fine hardware details. Three-quarter perspective from slightly above. Palette blue, turquoise, orange, whites, indigo. Highly legible at small sizes. No gradients around the icons, no frames. No letters or digits or branding or text.
Each cell must feature exactly the following icon, in this order:
Top left: a modern silver computer monitor with bright cobalt blue screen, a single large white gear on the screen, tiny navy feet stand.
Top middle: a square deep sea-teal computer cooling fan with mint turquoise blades, a single little orange-handled silver screwdriver leaning against it.
Top right: a small warm-white wireless router with two dark antennas and an orange three-arc wifi symbol hovering over its center.
Bottom left: a vivid violet external hard drive with a short looping USB cable, small yellow folder.
Bottom middle: long green RAM stick with black chips and gold contacts paired with a silver processor.
Bottom right: a compact sunny yellow repair toolbox with a dark blue handle, silver wrench sticking out.
No wording at all. Real alpha transparency outside each object, all six are separated.
```

## 志愿者工作台

```text
Use case: illustration-story. Create a companion illustration for the About section of a volunteer computer repair team's website. Only an illustration, no text or website interface. Landscape 3:2. Keep the same clean, sunny Japanese cel illustration direction as a bright cheerful summer campus scene. Strong, precise, varied ink-blue contour lines, fine material details, confident flat shadow shapes, luminous azure highlights, warm white sunlit workshop and fresh leafy greens, joyful but not childish. A candid storytelling moment at a repair workshop, medium shot slightly elevated from across the workbench. Two friendly adult Chinese engineering volunteers in their twenties, one young man in cobalt blue T-shirt wearing thin dark round glasses with slightly messy short black hair and one young woman in an ivory T-shirt with black hair tied up in a casual ponytail, sitting next to each other. They lean over the same OPENED BOTTOM of a laptop flat on a pale oak bench, a clear view of its motherboard and round fan. The young woman on the right is carefully using a yellow precision screwdriver on the fan with one hand, the man on the left is looking at the fan and smiling, resting his forearms on the edge of the table. Natural gestures, convincing hands and plausible machine parts. Both people's eyes directed at the repair instead of viewer. A blue tray of small screws and tools in the foreground. Sunny window with green trees, blue sky and soft clouds behind, simple neat shelving with a spare laptop and a potted green plant in the right background. Keep the two faces, hands and computer large and the main focal points. Warmth, concentration, collaboration. Full bleed art, no borders, no human text, no lettering, no brand marks, no logos, no speech bubbles, no watermarks. Original characters.
```

## 夜间首页

使用内置 image_gen 工具，以 [sky-workshop.webp](../assets/images/sky-workshop.webp) 为输入生成[夜间全景](../assets/images/night-workshop.webp)，日景原件保留。

```text
Use case: lighting-weather. Asset type: night theme background, ultra-wide panoramic editorial illustration, 2.35:1 full bleed. Input image is the EDIT TARGET. Please turn this illustration into its magical clear-night counterpart. Keep the exact same composition, framing, subject sizes, positions, all objects, the same adorable blue and white swallow holding a tiny orange screwdriver, same face and same laptop, screen and desktop, plant, tools and hills. Keep the original crisp Japanese cel illustration and ink contours.
Change only lighting and time of day. A deep, beautiful midnight navy blue sky, the first stars scattered finely, faint indigo and ultramarine luminous night clouds towards the right. A small delicate warm pale-gold crescent moon near x=57%, y=15%, behind the bird and well away from its face. A couple of gentle shooting stars above the horizon. City windows twinkle warm pale yellow far below. Luminous small stars and the same evening clouds reflected in the laptop screen; softly glowing periwinkle keys. The bird has beautifully defined iridescent cobalt plumage, a glowing cool blue rim light and a soft warm amber reflected light on the white belly. Warm pool of light on the dark wooden workbench from an unseen desk lamp at the right, a few firefly glows. Cinematic, cozy, vibrant contrasts, not dim or muddy. Preserve the very dark negative space of the left 45% of the composition as deep midnight-blue sky with a few tiny stars so that white typography can be added in code later. Keep any bright objects on the right. No text, no letters, no logos, no border, no UI. No reframing or cropping.
```

## 夜间工作台

使用内置 image_gen 工具，以 [volunteers.webp](../assets/images/volunteers.webp) 为输入生成[夜间工作台](../assets/images/night-volunteers.webp)。

```text
Use case: lighting-weather. This image is an edit target for the night-time version of the same website. Change ONLY time of day and illumination to a cozy, late-evening electronics workshop. Preserve the exact same two adult repair volunteers, pose, faces, hands, expression, laptop disassembly, tools, objects, framing and 3:2 aspect ratio. Outside the workshop window, a deep navy night sky with a few stars and warm tiny lights in the distant campus windows, overhead indigo leafy silhouettes in the moonlight. Inside the workshop, a soft pool of warm, golden light from an unseen work lamp lands on the workbench, circuitry and tools, and pleasantly illuminates the volunteers’ faces and hands. Gentle blue-violet edge lighting on their hair and shoulders. Strong and beautiful balance of cool navy shadows and warm highlights that feels natural at night. Keep their skin tones realistic within the cel illustration, colors rich, clean ink-blue strokes and Japanese hand-drawn animation illustration quality identical to the original. No added people, no text, no UI or logos. No crop and no repositioning.
```
