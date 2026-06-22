const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']

const imageProfiles = {
  avatar: {
    label: 'profile photo',
    maxWidth: 1000,
    maxHeight: 1000,
    ideal: '800 x 800 or 1000 x 1000',
    quality: 0.86,
  },
  product: {
    label: 'product image',
    maxWidth: 1600,
    maxHeight: 1000,
    ideal: '1200 x 800 or 1600 x 1000',
    quality: 0.84,
  },
}

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }

    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('This image could not be read. Try another file.'))
    }

    image.src = url
  })

const getTargetSize = (width, height, maxWidth, maxHeight) => {
  const scale = Math.min(1, maxWidth / width, maxHeight / height)
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

export const processImageUpload = async (file, profileName = 'product') => {
  const profile = imageProfiles[profileName] ?? imageProfiles.product

  if (!file) {
    throw new Error('Choose an image before uploading.')
  }

  if (!allowedImageTypes.includes(file.type)) {
    throw new Error('Use JPG, PNG, or WebP images only.')
  }

  if (file.size > 8 * 1024 * 1024) {
    throw new Error('This image is larger than 8 MB. Compress it first or choose a smaller image.')
  }

  const image = await loadImage(file)
  const { width, height } = getTargetSize(image.naturalWidth, image.naturalHeight, profile.maxWidth, profile.maxHeight)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Your browser could not prepare this image.')
  }

  context.drawImage(image, 0, 0, width, height)

  const dataUrl = canvas.toDataURL('image/webp', profile.quality)
  const wasResized = width !== image.naturalWidth || height !== image.naturalHeight
  const isAvatar = profileName === 'avatar'
  const aspectRatio = image.naturalWidth / image.naturalHeight
  const ratioMessage = isAvatar && (aspectRatio < 0.85 || aspectRatio > 1.15)
    ? `For the cleanest profile photo, use a square image like ${profile.ideal}.`
    : !isAvatar && (aspectRatio < 1.2 || aspectRatio > 1.9)
      ? `For product cards, wide images look best. Try ${profile.ideal}.`
      : ''

  return {
    dataUrl,
    width,
    height,
    originalWidth: image.naturalWidth,
    originalHeight: image.naturalHeight,
    wasResized,
    message: wasResized
      ? `Your ${profile.label} was optimized to ${width} x ${height}. ${ratioMessage}`.trim()
      : ratioMessage || `Your ${profile.label} is ready.`,
  }
}
