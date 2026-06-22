export const whatsappPhone = '2349038833731'

export const buildWhatsappLink = (message = 'Hello Subly, I need help with an order.') =>
  `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`

export const whatsappSupportLink = buildWhatsappLink()

export const whatsappGroupLink = buildWhatsappLink('Hello Subly, I want to join the Subly WhatsApp group for deals and updates.')

export const whatsappProductHelpLink = buildWhatsappLink('Hello Subly, I need help choosing a premium tool.')
