# 工作室局部素材生成提示

工具：内置 ImageGen。杯口与书页以工作室原图为编辑目标；手柄以原图的局部裁切为编辑目标。生成后只取局部，与原位像素配准并打包成 WebP。不使用整张生成图替换桌面。

## 杯口

Use case: precise-object-edit. Image 1 is the exact edit target. In the original rainy game designer studio photograph, change ONLY the small liquid surface in the ceramic mug on the left so the mug is now EMPTY and you can see a little bit deeper down the warm brown ceramic interior. Keep the rim as the exact same perspective ellipse at the same position and size and match the warm amber light and grain; preserve the shadow just inside the front rim. No hand, no changes to the mug body, cup handle, laptop, controller, or anything else. Preserve original composition, camera framing and landscape ratio exactly. This is a photograph edit for an aligned empty-cup sprite; do not draw lines or icons.

## 手写页

Use case: text-localization. This supplied image is the edit target and lighting/composition anchor. Make one photorealistic alternate still for the game UI. Edit only the RIGHT-hand paper page of the open foreground notebook. Replace the heading "GameDesign" with the exact single word "Zachary" (Z-a-c-h-a-r-y), in the same fluid, slanted brown hand-written pen calligraphy, naturally written and perspective-correct on the same warm rough paper, with a sparse few hand-sketched lines beneath. Leave the left page, slit at the spine, right page border and all four page corners EXACTLY where they are. Keep the original aspect ratio and camera, all pixel geometry and lighting elsewhere untouched (cup, keyboard, logos etc. completely unchanged). No new props, hands, stickers, vector lettering, watermarks, or visible UI. The right paper surface is the only changed area. The result will be composited as a registered photo patch.

## 手柄

Use case: precise-object-edit. Edit the supplied close-up of four bronze-topped gamepad face buttons strictly in place. Show all four buttons mechanically pressed, caps about flush with the dark housing rather than protruding, keeping original centers, circle diameters, perspective, all four exact positions, warm reflection and original absence of letters. Change nothing else (including the extra small oblong top-left button, background cup, left stick, housing, image framing). Do not move or add buttons. This is a source for four individually masked photoreal pressed-state sprites. No text, no printing, no icons, no graphics.

## 成品

- `art/studio-presses.webp`：四档杯面、四个压键状态和键鼠切片。
- `art/studio-page-turn.webp`：十五帧前翻／倒放素材，最后一帧显示手写 Zachary。
