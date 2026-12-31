# Profile layouts

- [Terminal](terminal.md) uses the hologram, quick profile facts, and featured projects.
- [Portfolio](portfolio.md) highlights engineering work, research, and open-source contributions.
- [Dashboard](dashboard.md) puts GitHub activity and technology groups first.

To switch designs, copy the chosen file into the root `README.md` and change asset links beginning with `../assets/` to `assets/`. Change the variant navigation links to start with `variants/`.

The portrait is a fictional placeholder. To animate a replacement, install Pillow and run `python3 scripts/render_hologram.py path/to/portrait.jpg` from the repository root. Replace `assets/portrait.webp` with a square still from the same photo and update the portrait captions and alt text.
