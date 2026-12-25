import React, { SVGProps } from 'react'

// Bendera Jepang: cakram merah di tengah latar putih.
export default function FlagJa(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 512 512"
      {...props}
    >
      <path fill="#fff" d="M0 0h512v512H0Z"></path>
      <circle cx="256" cy="256" r="154" fill="#bc002d"></circle>
    </svg>
  )
}
