import { useUserStore } from '@/store/modules/user'
import { unref } from 'vue'

class NetcoreWebsocket {
  Handle
  socket: WebSocket | null = null
  reconnectDelay = 2000
  maxReconnectDelay = 30000
  reconnectTimer: number | null = null
  heartbeatTimer: number | null = null
  heartbeatInterval = 30000
  manualClose = false

  constructor(handle: (msg: any) => void) {
    this.Handle = handle
  }

  doConnect() {
    // 创建 websocket, 并定义事件回调
    const raw = window.localStorage.getItem('localServerIp')
    const base = raw ?? window.location.origin
    const wsBase = base.replace(/^http:/, 'ws:').replace(/^https:/, 'wss:')

    try {
      // 读取 userId 在连接时取一次（避免在模块加载时取不到）
      const userStore = useUserStore()
      const userInfo: any = userStore && userStore.getUserInfo ? userStore.getUserInfo : {}
      const userId = userInfo?.Id ? encodeURIComponent(userInfo.Id) : ''

      const url = wsBase + '/WebSocket/Connect' + (userId ? `?userid=${userId}` : '')
      this.socket = new WebSocket(url)

      this.socket.onopen = () => {
        console.info('[NetcoreWebsocket] connected')
        // reset reconnect delay
        this.reconnectDelay = 2000
        this.startHeartbeat()
      }

      this.socket.onmessage = (e) => {
        try {
          this.accept(e.data)
        } catch (err) {
          console.error('[NetcoreWebsocket] message handling error', err)
        }
      }

      this.socket.onerror = (e) => {
        console.warn('[NetcoreWebsocket] socket error', e)
        // error 后一般会触发 close，close 会处理重连
      }

      this.socket.onclose = (ev) => {
        console.info('[NetcoreWebsocket] socket closed', ev)
        this.stopHeartbeat()
        this.socket = null
        if (!this.manualClose) {
          this.scheduleReconnect()
        }
      }
    } catch (e) {
      console.error('Failed to create WebSocket:', e)
      this.scheduleReconnect()
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer) return
    const delay = Math.min(this.reconnectDelay, this.maxReconnectDelay)
    console.info(`[NetcoreWebsocket] schedule reconnect in ${delay}ms`)
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null
      this.reconnectDelay = Math.min(Math.floor(this.reconnectDelay * 1.5), this.maxReconnectDelay)
      this.doConnect()
    }, delay)
  }

  startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeatTimer = window.setInterval(() => {
      this.send({ type: 'ping', ts: Date.now() })
    }, this.heartbeatInterval)
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  accept(result: any) {
    try {
      this.Handle(result)
    } catch (e) {
      console.error('[NetcoreWebsocket] accept handler error', e)
    }
  }

  send(data: any) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return false
    try {
      const payload = typeof data === 'string' ? data : JSON.stringify(data)
      this.socket.send(payload)
      return true
    } catch (e) {
      console.error('[NetcoreWebsocket] send error', e)
      return false
    }
  }

  startWebSocket() {
    this.manualClose = false
    // clear any pending reconnects before starting
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.doConnect()
  }

  close() {
    this.manualClose = true
    this.stopHeartbeat()
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (!this.socket) return
    try {
      this.socket.close()
    } catch (e) {
      console.warn('[NetcoreWebsocket] close error', e)
    }
    this.socket = null
  }
}

export default NetcoreWebsocket
