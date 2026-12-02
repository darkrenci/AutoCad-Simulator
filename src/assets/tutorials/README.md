# Built-in tutorial videos

Place an MP4, WebM, or Ogg video in this folder and name it after the tutorial's variation ID. For example, `line-standard.mp4` is the video for the Line variation. The admin manager shows the exact filename for the currently selected variation.

Run `npm run dev` to test locally. Restart the development server after adding or removing a file. Run `npm run build`, then commit and deploy the source and build as appropriate for your hosting. The build automatically includes the video, and every user of that deployment can watch it. No manifest or URL edit is needed.

Use only one supported file extension per variation ID. A built-in file takes priority over browser-local uploads and external URLs for that variation. Removing the file restores the existing local or external fallback. Older local uploads remain on the browser that created them; they are not automatically copied into this folder.

Existing filenames can also be linked in `src/data/builtInVideos.ts`. The Line and Polyline tutorials are already mapped to `DRAW PANEL_LINE TOOL.mp4` and `DRAW PANEL_POLYLINE TOOL.mp4`, respectively.

GitHub rejects regular Git files over 100 MB; use Git LFS for large videos and ensure the deployment environment fetches LFS files before building. Hosting providers may also impose file and deployment limits.
