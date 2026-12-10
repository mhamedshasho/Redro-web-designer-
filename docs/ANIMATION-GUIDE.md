# Redro Web Designer — Animation Studio Guide

## 1. Where to find it

1. Open **Open HTML project**.
2. Load an existing website containing an HTML file.
3. Open the **Animations** tab in the Project Workspace.

The Animation Studio currently works with imported HTML projects. It inserts CSS into that project's stylesheet list; it does not yet add motion properties to native Redro canvas nodes.

## 2. Create an animation

1. Choose a preset: Fade Up, Fade In, Slide Left, Pop, Pulse, or Float.
2. Set duration in milliseconds.
3. Set the delay.
4. Choose an easing curve.
5. Choose whether the effect runs once, a fixed number of times, or continuously.
6. Watch the live preview.
7. Review the generated CSS block.
8. Choose **Copy code** or **Insert into project CSS**.

When a stylesheet exists, the code is appended to the first CSS file. If the project has no CSS file, the workspace creates `styles/animations.css`. The generated stylesheet is included in the workspace preview and can be downloaded from the file list.

## 3. Apply the animation to an element

The generator creates a class such as:

```css
.redro-animate-fade-up {
  animation: redro-fadeup 700ms ease 0ms 1;
  animation-fill-mode: both;
  will-change: transform, opacity;
}
```

Add the generated class to the HTML element you want to animate:

```html
<div class="hero-title redro-animate-fade-up">
  Welcome to my website
</div>
```

The class name depends on the selected preset. Copy the exact class name shown below the generated code.

## 4. Ready-made snippets

The Animation Studio includes reusable CSS snippets:

- Hover Lift: raises a card when the pointer hovers over it.
- Button Press: gives a button hover and press feedback.
- Soft Glow: adds a subtle glow on hover.
- Gradient Text: applies a gradient to text.

Choose **Copy** to copy a snippet or **Add to CSS** to insert it into the imported project.

## 5. Animation design guidance

- Use short durations for button feedback and slightly longer durations for page entrances.
- Prefer transform and opacity for smooth browser rendering.
- Avoid animating large layout properties continuously.
- Avoid applying infinite motion to important text or controls.
- Keep movement subtle and consistent across the site.
- Respect reduced-motion preferences when preparing production websites.
- Test the exported/downloaded files in the target browsers.

## 6. Generated code format

The output is normal CSS, not an image or a screenshot. It is organized into a keyframes declaration and a reusable class. You can copy it, insert it into the project, or edit it in the Code editor.

Generated CSS is a starting point. Review class names and avoid adding the same keyframes repeatedly when combining several animations.
