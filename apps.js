// Each platform can have its own release history. Keep the newest build first.
function desktopReleases(base, macVersion, sizes, { macOS = 14, x64Version = macVersion, downloadBase } = {}) {
  return {
    mac: [{
      version: macVersion, requires: 'macOS ' + macOS + ' or later · Apple silicon',
      downloadBase, file: base + '-Mac-arm64.zip', size: sizes.mac
    }],
    windows: [{
      version: x64Version, requires: 'Windows · x64 · WebView2 Runtime',
      downloadBase, file: base + '-Windows-x64.zip', size: sizes.windows
    }],
    linux: [{
      version: x64Version, requires: 'Linux · x64 · glibc 2.34+ · GTK 3 · WebKitGTK 4.1',
      downloadBase, file: base + '-Linux-x64.zip', size: sizes.linux
    }]
  }
}

const apps = [
  {
    name: 'Draftboard',
    icon: 'Draftboard.png',
    tint: '#f6d58f',
    summary: 'Write notes, sketch ideas, and compose PDFs in one project.',
    description: 'Keep writing, drawings and PDF pages in separate tabs. Save the whole project with its layers intact, or export the finished work to share.',
    screens: [
      { image: 'draft-Markdown.webp', title: 'Markdown', platform: 'Mac', caption: 'Write in Markdown with color highlights for headings and inline formatting.' },
      { image: 'draft-Draw.webp', title: 'Draw', platform: 'Mac', caption: 'Sketch freely or arrange shapes and text in layers.' },
      { image: 'draft-RichText.webp', title: 'Rich Text / TXT', platform: 'Mac', caption: 'Format a document with fonts and lists or write plain text in a TXT file.' },
      { image: 'draft-PDFEdit.webp', title: 'PDF editor', platform: 'Mac', caption: 'Select an object on the page to adjust its position, size or text.' }
    ],
    releases: desktopReleases('Draftboard', '0.12.6', { mac: '13.1 MB', windows: '11.3 MB', linux: '7.8 MB' }, { x64Version: '0.1.1', downloadBase: 'https://github.com/viktorosobik24/vikbuilds/releases/download/draftboard-0.12.6/' })
  },
  {
    name: 'Pathlight',
    icon: 'Pathlight.png',
    tint: '#b9ddd4',
    summary: 'Search for files, preview images and group folders in a workspace.',
    description: 'Type a keyword or paste a path into Search. Switch between Icons, List and Columns in Browse and Workspace. Each remembers your last view.',
    screens: [
      { image: 'pathlight-columns-143.png', title: 'Columns', platform: 'Mac', caption: 'Swipe sideways with two fingers to browse folders. Drag a divider to give a filename or preview more room.' },
      { image: 'pathlight-workspace.png', title: 'Workspace', platform: 'Mac', caption: 'Use Icons to scan a project folder while keeping your other locations close at hand.' }
    ],
    releases: desktopReleases('Pathlight-1.4.3', '1.4.3', { mac: '3.0 MB', windows: '7.6 MB', linux: '4.9 MB' }, { downloadBase: 'https://github.com/viktorosobik24/vikbuilds/releases/download/pathlight-1.4.3/' })
  },
  {
    name: 'Universal Converter',
    icon: 'Universal.png',
    tint: '#ace4ce',
    summary: 'Convert images, audio and video in batches on your computer.',
    description: 'Drop files into a queue and pick an output format for each one. Turn HEIC photos into JPEGs, extract audio from a video or pack a folder into a ZIP.',
    screens: [
      { image: 'mac-batch.webp', title: 'Batch queue', platform: 'Mac', caption: 'Choose an output format for each file and a destination for the converted copies.' },
      { image: 'mac-settings.webp', title: 'Export settings', platform: 'Mac', caption: 'Adjust file quality and settings.' }
    ],
    releases: desktopReleases('Universal-Converter-0.2.6', '0.2.6', { mac: '29.9 MB', windows: '43.8 MB', linux: '39.4 MB' }, { macOS: 11, downloadBase: 'https://github.com/viktorosobik24/vikbuilds/releases/download/universal-converter-0.2.6/' })
  },
  {
    name: 'Transcript Vault',
    icon: 'TranscriptVault.svg',
    tint: '#c7d6eb',
    summary: 'Save YouTube captions as Markdown and search them offline.',
    description: 'Paste a YouTube link to save available captions as a Markdown file. Choose the caption language and keep your transcripts in a local folder you can open in your notes app.',
    screens: [
      { image: 'archive.png', title: 'Archive', platform: 'Mac', caption: 'Queue videos by URL, ID or playlist and choose where to save the transcripts.' },
      { image: 'library.png', title: 'Library', platform: 'Mac', caption: 'Search your archive by title or channel and open saved transcripts.' }
    ],
    releases: desktopReleases('TranscriptVault-1.0.7', '1.0.7', { mac: '77.9 MB', windows: '33.1 MB', linux: '46.5 MB' })
  },
  {
    name: 'MediaPull',
    icon: 'MediaPull.svg',
    tint: '#f3c1b5',
    summary: 'Save audio and video and cut clips from a longer recording.',
    description: 'Add a local recording or a link you have permission to download. Save the full recording or choose a start and end time to export a shorter clip.',
    screens: [
      { image: 'mac-queue.webp', title: 'Recordings', platform: 'Mac', caption: 'Choose separate formats for your audio and video files, then start the queue.' },
      { image: 'mac-clip.webp', title: 'Clip editor', platform: 'Mac', caption: 'Drag the handles or enter precise times to save part of a recording.' }
    ],
    releases: desktopReleases('MediaPull-0.2.1', '0.2.1', { mac: '98.9 MB', windows: '65.5 MB', linux: '78.7 MB' })
  },
  {
    name: 'Reading List Bridge',
    icon: 'Bridge.png',
    tint: '#c5c8f6',
    summary: 'Save articles from Chrome as Markdown or analyze them in Gemini.',
    description: 'Browse your Chrome Reading List, save articles as Markdown or analyze them in Gemini. Review the prompt before you send it.',
    screens: [
      { image: 'bridge-1.webp', title: 'Reading list', caption: 'Filter by unread articles, download a page or start a Gemini draft from one link.' },
      { image: 'bridge-2.webp', title: 'Open in Gemini', caption: 'Select two to ten articles and open them in Gemini.' },
      { image: 'bridge-3.webp', title: 'Preferences', caption: 'Customize the prompts for single articles and groups. The extension follows Chrome’s theme.' }
    ],
    store: 'https://chromewebstore.google.com/detail/reading-list-bridge/agdpcmhgddienmlkgnooimolhdfbcndg'
  }
]
