// 雨滴特效脚本
document.addEventListener("DOMContentLoaded", function () {
  // 如果已经存在画布，先移除
  const existingCanvas = document.getElementById("rainCanvas")
  if (existingCanvas) {
    existingCanvas.remove()
  }

  // 创建画布
  const canvas = document.createElement("canvas")
  canvas.id = "rainCanvas"
  canvas.style.position = "fixed"
  canvas.style.top = "0"
  canvas.style.left = "0"
  canvas.style.width = "100%"
  canvas.style.height = "100%"
  canvas.style.pointerEvents = "none"
  canvas.style.zIndex = "-1" // 确保在背景层
  document.body.appendChild(canvas)

  const ctx = canvas.getContext("2d")
  let width = (canvas.width = window.innerWidth)
  let height = (canvas.height = window.innerHeight)

  // 雨滴数组
  let rainDrops = []
  const rainDropCount = 100 // 雨滴数量

  // 雨滴类
  class RainDrop {
    constructor() {
      this.reset()
    }

    reset() {
      this.x = Math.random() * width
      this.y = Math.random() * -height
      this.speed = 2 + Math.random() * 5
      this.length = 10 + Math.random() * 20
      this.opacity = 0.1 + Math.random() * 0.3
    }

    update() {
      this.y += this.speed
      if (this.y > height) {
        this.reset()
      }
    }

    draw() {
      ctx.beginPath()
      ctx.moveTo(this.x, this.y)
      ctx.lineTo(this.x, this.y + this.length)
      ctx.strokeStyle = `rgba(174, 194, 224, ${this.opacity})`
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }

  // 初始化雨滴
  for (let i = 0; i < rainDropCount; i++) {
    rainDrops.push(new RainDrop())
  }

  // 动画循环
  function animate() {
    ctx.clearRect(0, 0, width, height)
    rainDrops.forEach((drop) => {
      drop.update()
      drop.draw()
    })
    requestAnimationFrame(animate)
  }

  // 窗口大小调整
  window.addEventListener("resize", function () {
    width = canvas.width = window.innerWidth
    height = canvas.height = window.innerHeight
  })

  // 启动动画
  animate()
});

// ==================== 密码验证系统 ====================
const PASSWORD_CONFIG = {
  correctPasswords: ["8848", "asdfghjkl"],
  storageKey: "alist_access_verified",
  expireHours: 24,
  maxAttempts: 5,
  attemptsKey: "alist_password_attempts",
  permanentBanKey: "alist_permanent_ban",
}

let passwordAttempts =
  parseInt(localStorage.getItem(PASSWORD_CONFIG.attemptsKey)) || 0
let musicPlayerInitialized = false
let adInitialized = false
let banTimerInterval = null

// 页面加载时检查
document.addEventListener("DOMContentLoaded", function () {
  console.log("页面加载完成，初始化验证系统...")

  const banData = localStorage.getItem(PASSWORD_CONFIG.permanentBanKey)
  if (banData) {
    try {
      const ban = JSON.parse(banData)
      const now = new Date().getTime()
      const banTime = ban.timestamp

      if (now - banTime < 5 * 60 * 1000) {
        console.log("用户仍在封禁期内，显示封禁界面")
        showPermanentBanScreen(banTime)
        return
      } else {
        console.log("封禁期已过，清除封禁状态")
        clearBanStatus()
      }
    } catch (e) {
      console.log("封禁数据解析失败，清除封禁状态")
      clearBanStatus()
    }
  }

  const stored = localStorage.getItem(PASSWORD_CONFIG.storageKey)
  let shouldShow = true

  if (stored) {
    try {
      const data = JSON.parse(stored)
      const now = new Date().getTime()
      const expireTime =
        data.timestamp + PASSWORD_CONFIG.expireHours * 60 * 60 * 1000

      if (now < expireTime) {
        shouldShow = false
        console.log("密码验证已通过，跳过弹窗")
        document.getElementById("passwordMask").style.display = "none"
        initCustomContent()
        setTimeout(() => initClickEffect(), 100)
        setTimeout(() => initFloatingAd(), 500)
        setTimeout(() => initMusicPlayer(), 800)
      }
    } catch (e) {
      console.log("验证数据解析失败，清除存储")
      localStorage.removeItem(PASSWORD_CONFIG.storageKey)
    }
  }

  if (shouldShow) {
    console.log("显示密码验证弹窗")
    document.getElementById("passwordMask").style.display = "flex"
    const passwordInput = document.getElementById("passwordInput")
    setTimeout(() => {
      passwordInput.focus()
      passwordInput.disabled = false
    }, 100)

    if (
      passwordAttempts > 0 &&
      passwordAttempts < PASSWORD_CONFIG.maxAttempts
    ) {
      showError(
        `剩余尝试次数: ${PASSWORD_CONFIG.maxAttempts - passwordAttempts}`,
      )
    }
  }

  const passwordInput = document.getElementById("passwordInput")
  if (passwordInput) {
    passwordInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        console.log("回车键触发验证")
        verifyPassword()
      }
    })
  }
})

// ==================== 显示永久封禁界面 ====================
function showPermanentBanScreen(banStartTime) {
  document.getElementById("passwordMask").style.display = "none"
  const banMask = document.getElementById("permanentBanMask")
  banMask.style.display = "block"

  const now = new Date().getTime()
  const banDuration = 5 * 60 * 1000
  const timePassed = now - banStartTime
  const timeLeft = Math.max(0, banDuration - timePassed)

  startBanTimer(timeLeft)

  setTimeout(() => {
    clearBanStatus()
    location.reload()
  }, timeLeft)
}

// ==================== 启动封禁倒计时 ====================
function startBanTimer(timeLeft) {
  if (banTimerInterval) {
    clearInterval(banTimerInterval)
  }

  updateBanTimerDisplay(timeLeft)

  banTimerInterval = setInterval(() => {
    timeLeft -= 1000

    if (timeLeft <= 0) {
      clearInterval(banTimerInterval)
      document.getElementById("banTimer").textContent = "0:00"
    } else {
      updateBanTimerDisplay(timeLeft)
    }
  }, 1000)
}

// ==================== 更新倒计时显示 ====================
function updateBanTimerDisplay(timeLeft) {
  const minutes = Math.floor(timeLeft / 1000 / 60)
  const seconds = Math.floor((timeLeft / 1000) % 60)
  const timerDisplay = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`
  document.getElementById("banTimer").textContent = timerDisplay
}

// ==================== 清除封禁状态 ====================
function clearBanStatus() {
  localStorage.removeItem(PASSWORD_CONFIG.permanentBanKey)
  localStorage.removeItem(PASSWORD_CONFIG.attemptsKey)
  passwordAttempts = 0

  if (banTimerInterval) {
    clearInterval(banTimerInterval)
    banTimerInterval = null
  }
}

// ==================== 验证密码 ====================
function verifyPassword() {
  console.log("开始验证密码...")

  const passwordInput = document.getElementById("passwordInput")
  const inputPassword = passwordInput.value.trim()
  const errorMessage = document.getElementById("errorMessage")

  if (passwordAttempts >= PASSWORD_CONFIG.maxAttempts) {
    showError("尝试次数已达上限，您已被永久封禁！")

    const banData = {
      timestamp: new Date().getTime(),
      attempts: passwordAttempts,
    }
    localStorage.setItem(
      PASSWORD_CONFIG.permanentBanKey,
      JSON.stringify(banData),
    )

    setTimeout(() => {
      document.getElementById("passwordMask").style.display = "none"
      showPermanentBanScreen(banData.timestamp)
    }, 1000)

    return
  }

  if (!inputPassword) {
    showError("请输入访问密码")
    shakeElement(passwordInput)
    return
  }

  if (PASSWORD_CONFIG.correctPasswords.includes(inputPassword)) {
    console.log("密码验证成功！")
    passwordAttempts = 0
    localStorage.removeItem(PASSWORD_CONFIG.attemptsKey)
    localStorage.removeItem(PASSWORD_CONFIG.permanentBanKey)

    const verifyData = {
      verified: true,
      timestamp: new Date().getTime(),
    }

    localStorage.setItem(
      PASSWORD_CONFIG.storageKey,
      JSON.stringify(verifyData),
    )

    const verifyBtn = document.getElementById("verifyBtn")
    if (verifyBtn) {
      verifyBtn.innerHTML = "✓ 验证成功"
      verifyBtn.style.background = "rgba(255,255,255,0.9)"
      verifyBtn.style.color = "#16a34a"
    }

    setTimeout(() => {
      console.log("隐藏弹窗，初始化网站功能...")
      document.getElementById("passwordMask").style.display = "none"
      initCustomContent()
      setTimeout(() => initClickEffect(), 100)
      setTimeout(() => initFloatingAd(), 500)
      setTimeout(() => initMusicPlayer(), 800)
    }, 800)
  } else {
    console.log("密码验证失败")
    passwordAttempts++
    localStorage.setItem(
      PASSWORD_CONFIG.attemptsKey,
      passwordAttempts.toString(),
    )

    const remaining = PASSWORD_CONFIG.maxAttempts - passwordAttempts

    if (remaining > 0) {
      showError(`密码错误，剩余尝试次数: ${remaining}`)
    } else {
      showError("尝试次数已达上限，您已被永久封禁！")

      const banData = {
        timestamp: new Date().getTime(),
        attempts: passwordAttempts,
      }
      localStorage.setItem(
        PASSWORD_CONFIG.permanentBanKey,
        JSON.stringify(banData),
      )

      setTimeout(() => {
        document.getElementById("passwordMask").style.display = "none"
        showPermanentBanScreen(banData.timestamp)
      }, 1000)
    }

    passwordInput.value = ""
    shakeElement(passwordInput)
    setTimeout(() => passwordInput.focus(), 10)
  }
}

// ==================== 点击烟花特效函数 ====================
function initClickEffect() {
  console.log("初始化点击特效...")

  // 移除现有的点击特效画布
  const existingCanvas = document.getElementById("click-canvas")
  if (existingCanvas) {
    existingCanvas.remove()
  }

  const canvas = document.createElement("canvas")
  canvas.style.position = "fixed"
  canvas.style.top = "0"
  canvas.style.left = "0"
  canvas.style.width = "100%"
  canvas.style.height = "100%"
  canvas.style.pointerEvents = "none"
  canvas.style.zIndex = "99999"
  canvas.id = "click-canvas"
  document.body.appendChild(canvas)

  const ctx = canvas.getContext("2d")
  let particles = []

  class Particle {
    constructor(x, y, color) {
      this.x = x
      this.y = y
      this.size = Math.random() * 3 + 1
      this.speedX = Math.random() * 6 - 3
      this.speedY = Math.random() * 6 - 3
      this.color = color
      this.life = 30
    }

    update() {
      this.x += this.speedX
      this.y += this.speedY
      this.life--
      this.size *= 0.95
    }

    draw() {
      ctx.fillStyle = this.color
      ctx.globalAlpha = this.life / 30
      ctx.beginPath()
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }

  resizeCanvas()
  window.addEventListener("resize", resizeCanvas)

  function createFireworks(x, y) {
    const colors = [
      "#ff0000",
      "#00ff00",
      "#0000ff",
      "#ffff00",
      "#ff00ff",
      "#00ffff",
    ]
    const color = colors[Math.floor(Math.random() * colors.length)]

    for (let i = 0; i < 50; i++) {
      particles.push(new Particle(x, y, color))
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let i = 0; i < particles.length; i++) {
      particles[i].update()
      particles[i].draw()

      if (particles[i].life <= 0) {
        particles.splice(i, 1)
        i--
      }
    }

    requestAnimationFrame(animate)
  }

  animate()

  document.addEventListener("click", function (e) {
    createFireworks(e.clientX, e.clientY)
  })
}

// ==================== 碰撞弹窗式浮动广告初始化函数 ====================
function initFloatingAd() {
  if (adInitialized) return

  if (localStorage.getItem("floating_ad_closed") === "true") {
    console.log("广告已被关闭，不再显示")
    return
  }

  console.log("初始化浮动广告...")

  // 移除现有的广告容器
  const existingAd = document.getElementById("custom-ad-container")
  if (existingAd) {
    existingAd.remove()
  }

  const adContainer = document.createElement("div")
  adContainer.id = "custom-ad-container"

  // 【修改】将整个广告内容包装在<a>标签内，添加跳转链接
  adContainer.innerHTML = `
    <a href="https://ymgjdsh.github.io/yinglaoqi/" target="_blank" style="text-decoration: none; color: inherit;">
      <div id="custom-ad">
        <div class="ad-image-container">
          <img src="https://manyacg.top/setu" alt="广告图片">
          <div class="ad-label">广告</div>
          <div class="ad-close-btn" onclick="closeFloatingAd(event)">×</div>
        </div>
        <div class="ad-text">
          <h4>欢迎访问我的博客</h4>
          <p>点击访问樱花佬气个人博客</p>
        </div>
      </div>
    </a>
  `

  document.body.appendChild(adContainer)

  setTimeout(() => {
    adContainer.style.display = "block"
  }, 1000)

  adInitialized = true
}

// 【修改】确保关闭按钮点击时阻止事件冒泡
function closeFloatingAd(event) {
  event.preventDefault()
  event.stopPropagation()

  const adContainer = document.getElementById("custom-ad-container")
  if (adContainer) {
    adContainer.style.display = "none"
    localStorage.setItem("floating_ad_closed", "true")
  }
}

// ==================== 音乐播放器相关函数 ====================
function initMusicPlayer() {
  if (musicPlayerInitialized) return

  console.log("开始初始化音乐播放器...")

  // 移除现有的音乐播放器
  const existingPlayer = document.getElementById("music-player-container")
  if (existingPlayer) {
    existingPlayer.remove()
  }

  const existingMeting = document.getElementById("meting-js")
  if (existingMeting) {
    existingMeting.remove()
  }

  // 创建播放器容器
  const playerContainer = document.createElement("div")
  playerContainer.id = "music-player-container"
  playerContainer.style.marginBottom = "20px"

  // 找到插入位置
  const customizeDiv = document.getElementById("customize")
  if (customizeDiv && customizeDiv.firstChild) {
    customizeDiv.insertBefore(playerContainer, customizeDiv.firstChild)
  }

  // 定义多个歌单
  const playlists = [
    { id: "8818612227", name: "经典老歌" },
    { id: "3778678", name: "热门歌曲" },
    { id: "17742189666", name: "轻音乐" },
    { id: "5199618145", name: "电子音乐" },
    { id: "5916528441", name: "流行歌曲" },
  ]

  // 随机选择一个歌单
  const selectedPlaylist =
    playlists[Math.floor(Math.random() * playlists.length)]

  // 使用APlayer和MetingJS创建播放器
  const loadMeting = () => {
    if (window.Meting) {
      createPlayer(selectedPlaylist)
      return
    }

    const script = document.createElement("script")
    script.src =
      "https://cdn.jsdelivr.net/npm/meting@2.0.1/dist/Meting.min.js"
    script.onload = function () {
      console.log("MetingJS 加载成功")
      createPlayer(selectedPlaylist)
    }

    script.onerror = function () {
      console.error("MetingJS 加载失败")
      const container = document.getElementById("music-player-container")
      if (container) {
        container.innerHTML =
          '<div style="text-align:center;color:#666;padding:20px;">音乐播放器加载失败</div>'
      }
    }

    document.head.appendChild(script)
  }

  const createPlayer = (playlist) => {
    playerContainer.innerHTML = `
      <meting-js
        fixed="true"
        autoplay="true"
        theme="#409EFF"
        list-folded="true"
        order="random"
        preload="auto"
        volume="0.6"
        server="netease"
        type="playlist"
        id="${playlist.id}">
      </meting-js>
      <div style="text-align:center;margin-top:5px;color:#888;font-size:12px;">
        正在播放: ${playlist.name} 歌单 (随机播放)
      </div>
    `

    console.log("音乐播放器已创建，使用歌单ID:", playlist.id)
    musicPlayerInitialized = true

    // 【修复】延迟强制折叠歌单列表
    setTimeout(() => {
      forceFoldPlaylist()
    }, 1500)

    // 延迟自动播放
    setTimeout(() => {
      autoPlayMusic()
    }, 1000)
  }

  loadMeting()
}

// 【新增】强制折叠歌单列表函数
function forceFoldPlaylist() {
  console.log("尝试强制折叠歌单列表...")

  // 方法1：通过APlayer实例
  if (window.aplayers && window.aplayers.length > 0) {
    const player = window.aplayers[0]
    if (player && typeof player.setListFolded === "function") {
      player.setListFolded(true)
      console.log("通过APlayer实例强制折叠成功")
    }
  }

  // 方法2：通过点击列表按钮
  const listBtn = document.querySelector(".aplayer .aplayer-list-btn")
  if (listBtn) {
    // 先展开再折叠（确保状态切换）
    const isFolded = listBtn.classList.contains("aplayer-list-mini")
    if (!isFolded) {
      listBtn.click()
      console.log("通过点击列表按钮强制折叠成功")
    }
  }

  // 方法3：直接修改DOM样式
  const listElement = document.querySelector(".aplayer-list")
  if (listElement) {
    listElement.style.display = "none"
    console.log("通过直接修改DOM样式折叠成功")

    // 确保列表按钮显示正确状态
    const listBtnIcon = document.querySelector(
      ".aplayer-list-btn .aplayer-icon",
    )
    if (listBtnIcon) {
      listBtnIcon.style.transform = "rotate(90deg)"
    }
  }

  // 方法4：监听列表点击事件，确保可以正常切换
  setTimeout(() => {
    const listBtn = document.querySelector(".aplayer .aplayer-list-btn")
    if (listBtn && !listBtn.hasAttribute("data-fixed-click")) {
      listBtn.setAttribute("data-fixed-click", "true")
      listBtn.addEventListener("click", function () {
        setTimeout(() => {
          // 确保列表按钮图标状态正确
          const listBtnIcon = document.querySelector(
            ".aplayer-list-btn .aplayer-icon",
          )
          const listElement = document.querySelector(".aplayer-list")
          if (listElement && listBtnIcon) {
            const isListVisible =
              listElement.style.display !== "none" &&
              listElement.offsetHeight > 0
            if (isListVisible) {
              listBtnIcon.style.transform = "rotate(90deg)"
            } else {
              listBtnIcon.style.transform = "rotate(0deg)"
            }
          }
        }, 10)
      })
    }
  }, 100)
}

function autoPlayMusic() {
  console.log("尝试自动播放音乐...")

  let attempts = 0
  const maxAttempts = 15

  const tryPlay = setInterval(function () {
    attempts++

    // 方法1：通过APlayer实例
    if (window.aplayers && window.aplayers.length > 0) {
      const player = window.aplayers[0]
      if (player && player.audio.paused) {
        player.play()
        console.log("音乐播放器：通过APlayer实例播放成功")
        clearInterval(tryPlay)
        return
      }
    }

    // 方法2：点击播放按钮
    const playButton = document.querySelector(".aplayer .aplayer-play")
    if (playButton && playButton.title !== "暂停") {
      playButton.click()
      console.log("音乐播放器：通过点击按钮播放成功")
      clearInterval(tryPlay)
      return
    }

    // 达到最大尝试次数
    if (attempts >= maxAttempts) {
      console.warn("音乐播放器：自动播放失败，可能需要手动点击播放")
      clearInterval(tryPlay)
    }
  }, 500)
}

// ==================== 通用工具函数 ====================
function resetPassword() {
  const passwordInput = document.getElementById("passwordInput")
  const errorMessage = document.getElementById("errorMessage")

  passwordInput.value = ""
  errorMessage.textContent = ""
  errorMessage.classList.remove("show")

  if (passwordInput) {
    passwordInput.disabled = false
    passwordInput.placeholder = "输入访问密码,没有密码？👇"
  }

  passwordInput.focus()
}

function showError(message) {
  const errorMessage = document.getElementById("errorMessage")
  if (errorMessage) {
    errorMessage.textContent = message
    errorMessage.classList.add("show")
  }
}

function shakeElement(element) {
  if (element) {
    element.style.animation = "none"
    setTimeout(() => {
      element.style.animation = "shake 0.5s ease"
      setTimeout(() => {
        element.style.animation = ""
      }, 500)
    }, 10)
  }
}

// ==================== Alist文件列表悬停特效逻辑 ====================
function initFileHoverEffects() {
  console.log("初始化文件列表悬停特效...")

  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.addedNodes.length > 0) {
        setTimeout(attachHoverEffects, 100)
      }
    })
  })

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  })

  setTimeout(attachHoverEffects, 500)
}

function attachHoverEffects() {
  const fileItems = document.querySelectorAll(
    '.obj-box .item, .file-item, .list-item, [class*="item"]:not(.custom-theme-toggle):not(.tk-comment):not(.aplayer)',
  )

  console.log(`找到 ${fileItems.length} 个文件列表项`)

  fileItems.forEach((item) => {
    if (item.hasAttribute("data-hover-bound")) return

    item.setAttribute("data-hover-bound", "true")

    let hoverTimer = null
    let hoverStartTime = 0
    let isRgbActive = false

    item.addEventListener("mouseenter", function (e) {
      hoverStartTime = Date.now()
      isRgbActive = false

      item.classList.remove("rgb-effect")

      hoverTimer = setInterval(function () {
        const elapsed = Date.now() - hoverStartTime
        const elapsedSeconds = elapsed / 1000

        if (elapsedSeconds < 2) {
          item.style.animation = "shakeBase 0.2s linear infinite"
          item.classList.add("shaking")
        } else if (elapsedSeconds < 4) {
          item.style.animation = "shakeMedium 0.15s linear infinite"
          item.classList.add("shaking")
        } else if (elapsedSeconds < 5) {
          item.style.animation = "shakeStrong 0.1s linear infinite"
          item.classList.add("shaking")
        } else {
          clearInterval(hoverTimer)
          hoverTimer = null

          item.classList.remove("shaking")
          item.classList.add("rgb-effect")
          isRgbActive = true
        }
      }, 100)
    })

    item.addEventListener("mouseleave", function (e) {
      if (hoverTimer) {
        clearInterval(hoverTimer)
        hoverTimer = null
      }

      item.classList.remove("shaking")
      item.classList.remove("rgb-effect")

      item.style.animation = ""
      item.style.transform = ""
      item.style.zIndex = ""
      item.style.boxShadow = ""
      item.style.filter = ""

      isRgbActive = false
      hoverStartTime = 0
    })

    item.addEventListener("click", function (e) {
      if (hoverTimer) {
        clearInterval(hoverTimer)
        hoverTimer = null
      }

      item.classList.remove("shaking")
      item.classList.remove("rgb-effect")

      item.style.animation = ""
      item.style.transform = ""
      item.style.zIndex = ""
      item.style.boxShadow = ""
      item.style.filter = ""

      isRgbActive = false
      hoverStartTime = 0
    })
  })
}

// ==================== 初始化自定义内容 ====================
function initCustomContent() {
  console.log("初始化自定义内容...")

  const customizeDiv = document.getElementById("customize")
  if (customizeDiv) {
    customizeDiv.style.display = ""
  }

  if (typeof twikoo === "object") {
    try {
      twikoo.init({
        envId: "https://shitcomment.vercel.app",
        el: "#tcomment",
        path: location.pathname,
        lang: "zh-CN",
      })
      console.log("Twikoo评论系统初始化成功")
    } catch (e) {
      console.error("Twikoo初始化失败:", e)
    }
  }

  initThemeToggleButton()
  setTimeout(initFileHoverEffects, 500)
  window.dispatchEvent(new Event("passwordVerified"))
}

// ==================== 自定义主题切换按钮 ====================
function initThemeToggleButton() {
  // 移除现有的主题切换按钮
  const existingToggle = document.querySelector(".custom-theme-toggle")
  if (existingToggle) {
    existingToggle.remove()
  }

  const themeToggleBtn = document.createElement("div")
  themeToggleBtn.className = "custom-theme-toggle"
  themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>'
  themeToggleBtn.title = "切换夜间/早晨模式"

  document.body.appendChild(themeToggleBtn)

  updateThemeIcon()

  themeToggleBtn.addEventListener("click", function () {
    toggleTheme()
  })

  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.attributeName === "class") {
        updateThemeIcon()
      }
    })
  })

  observer.observe(document.body, { attributes: true })
}

function updateThemeIcon() {
  const themeToggleBtn = document.querySelector(".custom-theme-toggle")
  if (!themeToggleBtn) return

  const isDarkMode = document.body.classList.contains("hope-ui-dark")
  const icon = themeToggleBtn.querySelector("i")

  if (isDarkMode) {
    icon.className = "fas fa-sun"
    themeToggleBtn.title = "切换到早晨模式"
  } else {
    icon.className = "fas fa-moon"
    themeToggleBtn.title = "切换到夜间模式"
  }
}

function toggleTheme() {
  const body = document.body
  const isDarkMode = body.classList.contains("hope-ui-dark")

  if (isDarkMode) {
    body.classList.remove("hope-ui-dark")
    body.classList.add("hope-ui-light")
    localStorage.setItem("hope-ui-theme", "light")
  } else {
    body.classList.remove("hope-ui-light")
    body.classList.add("hope-ui-dark")
    localStorage.setItem("hope-ui-theme", "dark")
  }

  updateThemeIcon()

  if (window.dispatchEvent) {
    window.dispatchEvent(new Event("hope-ui-theme-change"))
  }
}

// 清除所有存储（调试用）
function clearPasswordStorage() {
  localStorage.removeItem(PASSWORD_CONFIG.storageKey)
  localStorage.removeItem(PASSWORD_CONFIG.attemptsKey)
  localStorage.removeItem(PASSWORD_CONFIG.permanentBanKey)
  localStorage.removeItem("floating_ad_closed")
  location.reload()
}

// 手动解除封禁（调试用）
function forceRemoveBan() {
  clearBanStatus()
  alert("封禁已手动解除，页面将重新加载。")
  location.reload()
}

// 调试函数
window.debugSite = function () {
  console.log("=== 网站调试信息 ===")
  console.log(
    "密码验证状态:",
    localStorage.getItem(PASSWORD_CONFIG.storageKey),
  )
  console.log(
    "尝试次数:",
    localStorage.getItem(PASSWORD_CONFIG.attemptsKey),
  )
  console.log(
    "永久封禁状态:",
    localStorage.getItem(PASSWORD_CONFIG.permanentBanKey),
  )
  console.log("广告关闭状态:", localStorage.getItem("floating_ad_closed"))
  console.log("广告容器:", document.getElementById("custom-ad-container"))
  console.log("音乐播放器状态:", musicPlayerInitialized)
  console.log("MetingJS 状态:", typeof window.Meting)
  console.log("APlayer 状态:", typeof APlayer)

  const banData = localStorage.getItem(PASSWORD_CONFIG.permanentBanKey)
  if (banData) {
    try {
      const ban = JSON.parse(banData)
      const now = new Date().getTime()
      const banTime = ban.timestamp
      const timePassed = now - banTime
      const remaining = Math.max(0, 5 * 60 * 1000 - timePassed)
      console.log(`封禁已过去: ${Math.floor(timePassed / 1000)}秒`)
      console.log(
        `封禁剩余时间: ${Math.floor(remaining / 1000)}秒 (${Math.ceil(remaining / 1000 / 60)}分钟)`,
      )
    } catch (e) {
      console.error("封禁时间解析失败")
    }
  }

  console.log("====================")
}

window.forceRemoveBan = forceRemoveBan