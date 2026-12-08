import { items as menuItems } from './menu'
import { cakes } from './cakes'
import { drinks } from './drinks'
import { iceCreams } from './iceCream'

const toPrice = (price) => Number(String(price).replace('$', '').trim())

export const orderMenu = [
  ...menuItems.map(([image, name, description, price]) => ({ image, name, description, price: toPrice(price), category: 'Menu' })),
  ...cakes.map(([image, name, description, price]) => ({ image, name, description, price: toPrice(price), category: 'Cakes' })),
  ...drinks.map(([image, name, description, price]) => ({ image, name, description, price: toPrice(price), category: 'Drinks' })),
  ...iceCreams.map(([image, name, description, price]) => ({ image, name, description, price: toPrice(price), category: 'Ice Cream' }))
]
