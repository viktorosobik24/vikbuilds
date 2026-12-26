const gallery = document.querySelector('.catalog')
const backToTop = document.getElementById('back-to-top')
const screenshotVersion = new URL(document.currentScript.src).search
const downloadBase = document.currentScript.dataset.downloadBase || 'downloads/'
const details = document.querySelector('#details')
const viewer = document.querySelector('#viewer')
const stage = document.querySelector('.stage')
const screenError = stage.querySelector('.screen-error')
const screenImages = document.querySelectorAll('#screenshot, #viewer img')
const platformNames = { mac: 'Mac', windows: 'Windows', linux: 'Linux' }
const version = document.querySelector('#version')
const versionOptions = document.querySelector('#version-options')
const versionPicker = document.querySelector('.version-picker')
const download = document.querySelector('#download-file')
let selectedVersion = 0
let activeVersion = 0
let currentApp
let screenIndex
const system = navigator.userAgentData?.platform || navigator.platform
let platform = /Win/i.test(system) ? 'windows' : /Linux.*(?:x86_64|x64)|^Linux$/i.test(system) ? 'linux' : 'mac'
document.querySelector('input[value="' + platform + '"]').checked = true

document.getElementById('year').textContent = new Date().getFullYear()
function updateBackToTop() {
  backToTop.hidden = gallery.scrollTop < 1 || gallery.scrollHeight <= gallery.clientHeight
}
gallery.addEventListener('scroll', updateBackToTop, { passive: true })
new ResizeObserver(updateBackToTop).observe(gallery)
backToTop.addEventListener('click', () => {
  gallery.focus({ preventScroll: true })
  gallery.scrollTo({ top: 0 })
})

for (const app of apps) {
  const tile = document.querySelector('#tile').content.firstElementChild.cloneNode(true)
  tile.querySelector('img').src = 'assets/icons/' + app.icon
  tile.querySelector('.app-name').textContent = app.name
  tile.querySelector('.summary').textContent = app.summary
  tile.addEventListener('click', () => {
    currentApp = app
    document.querySelector('#app-image').src = tile.querySelector('img').src
    document.querySelector('#app-title').textContent = app.name
    document.querySelector('#description').textContent = app.description
    details.style.setProperty('--tint', app.tint)
    showScreen(0)
    document.querySelector('.downloads').hidden = Boolean(app.store)
    document.querySelector('#extension').hidden = !app.store
    if (app.store) document.querySelector('#store-link').href = app.store
    else showVersions()
    details.showModal()
    details.scrollTop = 0
  })
  gallery.append(tile)
}

function showScreen(index, retry = false) {
  const screens = currentApp.screens
  screenIndex = (index + screens.length) % screens.length
  const screen = screens[screenIndex]
  const src = 'assets/screens/' + screen.image + (retry ? '?retry=' + Date.now() : screenshotVersion)
  screenError.hidden = true
  stage.setAttribute('aria-label', 'Enlarge screenshot')
  stage.setAttribute('aria-haspopup', 'dialog')
  for (const image of screenImages) {
    image.src = src
    image.alt = [currentApp.name, screen.title, screen.platform].filter(Boolean).join(' — ')
  }
  document.querySelector('#screen-title').textContent = screen.title
  document.querySelector('#screen-platform').textContent = screen.platform || ''
  document.querySelector('#caption').textContent = screen.caption
  for (const counter of document.querySelectorAll('.counter')) {
    counter.textContent = (screenIndex + 1) + ' / ' + screens.length
  }
}

for (const image of screenImages) {
  image.addEventListener('error', () => {
    if (!image.complete || image.naturalWidth) return
    if (viewer.open) viewer.close()
    screenError.hidden = false
    stage.setAttribute('aria-label', 'Screenshot unavailable. Retry')
    stage.removeAttribute('aria-haspopup')
  })
}
stage.addEventListener('click', () => {
  if (!screenError.hidden) showScreen(screenIndex, true)
  else viewer.showModal()
})
for (const surface of document.querySelectorAll('.stage, #viewer img')) {
  let start
  surface.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null
  }, { passive: true })
  surface.addEventListener('touchend', event => {
    if (!start) return
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    const dy = end.clientY - start.clientY
    start = null
    if (Math.abs(dx) > Math.max(44, 2 * Math.abs(dy))) {
      if (event.cancelable) event.preventDefault()
      showScreen(screenIndex + (dx < 0 ? 1 : -1))
    }
  })
}
for (const modal of [details, viewer]) {
  modal.querySelector('.close').addEventListener('click', () => modal.close())
  modal.querySelector('.prev').addEventListener('click', () => showScreen(screenIndex - 1))
  modal.querySelector('.next').addEventListener('click', () => showScreen(screenIndex + 1))
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close()
  })
  modal.addEventListener('keydown', event => {
    if (event.target.closest('.downloads, #extension')) return
    if (event.key === 'ArrowRight') showScreen(screenIndex + 1)
    if (event.key === 'ArrowLeft') showScreen(screenIndex - 1)
  })
}

function showVersions() {
  closeVersions()
  const releases = currentApp.releases[platform]
  const pending = document.querySelector('#pending')
  document.querySelector('#available').hidden = !releases.length
  pending.hidden = releases.length > 0
  versionOptions.replaceChildren()
  download.removeAttribute('href')
  if (!releases.length) {
    pending.textContent = currentApp.name + ' for ' + platformNames[platform] + ' is coming soon.'
    return
  }

  const showCompatibility = releases.some(release => release.requires !== releases[0].requires)
  versionOptions.classList.toggle('with-requirements', showCompatibility)
  releases.forEach((release, index) => {
    const option = document.createElement('li')
    option.id = 'release-' + index
    option.setAttribute('role', 'option')
    option.setAttribute('aria-selected', 'false')
    const label = document.createElement('span')
    label.textContent = 'v' + release.version + (release.preview ? ' — Preview' : index === 0 ? ' — Latest' : '')
    option.append(label)
    if (showCompatibility) {
      const requirements = document.createElement('small')
      requirements.textContent = release.requires
      option.append(requirements)
    }
    option.addEventListener('click', () => {
      selectVersion(index)
      version.focus({ preventScroll: true })
    })
    versionOptions.append(option)
  })
  selectVersion(0)
}

function selectVersion(index) {
  closeVersions()
  versionOptions.children[selectedVersion]?.setAttribute('aria-selected', 'false')
  selectedVersion = index
  const option = versionOptions.children[index]
  option.setAttribute('aria-selected', 'true')
  version.querySelector('span').textContent = option.firstElementChild.textContent
  const release = currentApp.releases[platform][index]
  document.querySelector('#requirements').textContent = release.requires
  const format = release.file.split('.').pop().toUpperCase()
  const label = 'Download ' + format + ' · ' + release.size
  download.href = (release.downloadBase || downloadBase) + encodeURIComponent(release.file)
  download.querySelector('span').textContent = label
  download.setAttribute('aria-label', label + ', ' + currentApp.name + ' ' + release.version + ' for ' + platformNames[platform])
}

// Keep keyboard focus on the trigger. Only commit a release on click or confirmation.
function highlightVersion(index) {
  versionOptions.children[activeVersion]?.classList.remove('active')
  activeVersion = Math.max(0, Math.min(index, versionOptions.children.length - 1))
  const option = versionOptions.children[activeVersion]
  option.classList.add('active')
  version.setAttribute('aria-activedescendant', option.id)
  // Scroll only the list, keeping the dialog and download link stationary.
  const padding = versionOptions.firstElementChild.offsetTop
  const top = option.offsetTop - padding
  const bottom = option.offsetTop + option.offsetHeight + padding
  if (top < versionOptions.scrollTop) versionOptions.scrollTop = top
  else if (bottom > versionOptions.scrollTop + versionOptions.clientHeight) {
    versionOptions.scrollTop = bottom - versionOptions.clientHeight
  }
}

const detailsSheet = details.querySelector('.sheet')
function fitVersionMenu(index) {
  if (versionOptions.hidden) return
  // Keep the overlay inside the existing sheet, including after rotating a phone.
  const room = detailsSheet.getBoundingClientRect().bottom - versionOptions.getBoundingClientRect().top
  versionOptions.style.setProperty('--menu-room', (room - 8) + 'px')
  highlightVersion(index)
}
new ResizeObserver(() => fitVersionMenu(activeVersion)).observe(detailsSheet)

function openVersions() {
  version.focus({ preventScroll: true })
  versionOptions.hidden = false
  version.setAttribute('aria-expanded', 'true')
  fitVersionMenu(selectedVersion)
  // When the trigger is at the very bottom of a scrolled dialog, reveal the menu.
  const clipped = versionOptions.getBoundingClientRect().bottom - details.getBoundingClientRect().bottom
  if (clipped > 0) details.scrollTop += Math.ceil(clipped) + 8
}

function closeVersions() {
  versionOptions.hidden = true
  version.setAttribute('aria-expanded', 'false')
  version.removeAttribute('aria-activedescendant')
}

version.addEventListener('click', () => versionOptions.hidden ? openVersions() : closeVersions())
version.addEventListener('keydown', event => {
  if (versionOptions.hidden) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    openVersions()
    if (event.key.startsWith('Arrow')) return
  }
  switch (event.key) {
    case 'ArrowDown': highlightVersion(activeVersion + 1); break
    case 'ArrowUp': highlightVersion(activeVersion - 1); break
    case 'Home': highlightVersion(0); break
    case 'End': highlightVersion(versionOptions.children.length - 1); break
    case 'Enter':
    case ' ': selectVersion(activeVersion); break
    case 'Escape': closeVersions(); break
    case 'Tab': closeVersions(); return
    default: return
  }
  event.preventDefault()
})
function dismissVersions(event) {
  if (!versionOptions.hidden && !versionPicker.contains(event.target)) closeVersions()
}
// A mouse press on a list item would otherwise move focus to the enclosing dialog.
versionOptions.addEventListener('mousedown', event => {
  if (event.target.closest('[role="option"]')) event.preventDefault()
})
details.addEventListener('click', dismissVersions)
details.addEventListener('close', closeVersions)
details.addEventListener('cancel', event => {
  if (versionOptions.hidden) return
  event.preventDefault()
  closeVersions()
})

document.querySelector('.platforms').addEventListener('change', event => {
  platform = event.target.value
  showVersions()
})

// Contact form. Keep drafts in the open page until the service accepts them.
const contact = document.querySelector('#contact')
const form = document.querySelector('#contact-form')
const emailField = form.elements.email
const messageField = form.elements.message
const sendButton = form.querySelector('button[type="submit"]')
const sendLabel = sendButton.querySelector('span')
const contactError = document.querySelector('#contact-error')
const success = document.querySelector('#contact-success')
const localFile = location.protocol === 'file:'
const recipient = 'viktor.osobik@gmail.com'

if (localFile) {
  form.querySelector('.delivery-note').textContent =
    'Local preview. You can open a draft in your email app to send it.'
  sendLabel.textContent = 'Open email draft'
}

document.querySelector('.contact').addEventListener('click', () => {
  contact.showModal()
  contact.scrollTop = 0
})
for (const button of contact.querySelectorAll('.close, #contact-success button')) {
  button.addEventListener('click', () => contact.close())
}
contact.addEventListener('click', event => {
  if (event.target === contact) contact.close()
})
contact.addEventListener('close', () => {
  success.hidden = true
  form.hidden = false
})
messageField.addEventListener('input', () => messageField.setCustomValidity(''))
form.addEventListener('input', () => { contactError.hidden = true })

function emailDraft() {
  const body = messageField.value.trim() + '\n\nReply to: ' + emailField.value.trim()
  return 'mailto:' + recipient + '?subject=' + encodeURIComponent(form.elements.subject.value) +
    '&body=' + encodeURIComponent(body)
}

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (sendButton.disabled || form.elements.botcheck.checked) return
  if (!messageField.value.trim()) {
    messageField.setCustomValidity('Please enter a message.')
    messageField.reportValidity()
    return
  }
  if (localFile) {
    location.href = emailDraft()
    return
  }

  const data = new FormData(form)
  data.set('message', messageField.value.trim())
  contactError.hidden = true
  sendButton.disabled = true
  emailField.readOnly = messageField.readOnly = true
  sendLabel.textContent = 'Sending…'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
      signal: controller.signal
    })
    if (!response.ok) throw new Error('Request failed')
    const result = await response.json()
    if (result.success !== true) throw new Error('Submission declined')
    form.reset()
    form.hidden = true
    success.hidden = false
    if (contact.open) success.focus()
  } catch {
    const fallback = document.createElement('a')
    fallback.href = emailDraft()
    fallback.textContent = 'open an email draft'
    contactError.replaceChildren('Couldn’t confirm delivery. Please try again or ', fallback, '.')
    contactError.hidden = false
  } finally {
    clearTimeout(timer)
    sendButton.disabled = false
    emailField.readOnly = messageField.readOnly = false
    sendLabel.textContent = 'Send message'
  }
})
