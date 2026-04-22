type ToastType = 'success' | 'error' | 'info'

interface ToastState {
  visible:  boolean
  type:     ToastType
  message:  string
}

let _timer: ReturnType<typeof setTimeout> | null = null

export function useToast() {
  const toast = useState<ToastState>('toast', () => ({ visible: false, type: 'info', message: '' }))

  function show(message: string, type: ToastType = 'info', duration = 3000) {
    if (_timer) clearTimeout(_timer)
    toast.value = { visible: true, type, message }
    _timer = setTimeout(() => dismiss(), duration)
  }

  function dismiss() {
    toast.value.visible = false
    if (_timer) { clearTimeout(_timer); _timer = null }
  }

  return { toast, show, dismiss }
}
