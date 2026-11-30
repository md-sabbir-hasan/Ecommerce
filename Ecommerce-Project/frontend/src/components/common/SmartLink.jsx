// src/components/common/SmartLink.jsx — router <Link> for in-app paths, plain <a> for anchors / external / tel: / mailto:
import { Link } from 'react-router-dom'

export default function SmartLink({ href = '', children, ...rest }) {
  const isRoute = href.startsWith('/') && !href.startsWith('/#')
  if (isRoute) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    )
  }
  const external = /^https?:\/\//i.test(href)
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})} {...rest}>
      {children}
    </a>
  )
}
