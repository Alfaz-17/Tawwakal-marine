import { permanentRedirect } from 'next/navigation'

export default function ProductIndex() {
  permanentRedirect('/products')
}
