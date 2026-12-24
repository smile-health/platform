import React, { SVGProps } from 'react'

// Bendera Tiongkok: satu bintang besar dan empat bintang kecil.
const STAR = 'M0-1 .225-.309H.951L.363.118.588.809 0 .382-.588.809-.363.118-.951-.309H-.225Z'

export default function FlagZh(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 512 512"
      {...props}
    >
      <path fill="#ee1c25" d="M0 0h512v512H0Z"></path>
      <g fill="#ff0">
        <path d={STAR} transform="translate(140 170) scale(88)"></path>
        <path d={STAR} transform="translate(272 80) rotate(23) scale(28)"></path>
        <path d={STAR} transform="translate(324 134) rotate(46) scale(28)"></path>
        <path d={STAR} transform="translate(324 210) rotate(70) scale(28)"></path>
        <path d={STAR} transform="translate(272 264) rotate(21) scale(28)"></path>
      </g>
    </svg>
  )
}
