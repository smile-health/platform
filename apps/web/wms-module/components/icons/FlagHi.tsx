import React, { SVGProps } from 'react'

// Bendera India: jingga, putih, hijau dengan Ashoka Chakra berjari 24.
export default function FlagHi(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 512 512"
      {...props}
    >
      <path fill="#f93" d="M0 0h512v170.7H0Z"></path>
      <path fill="#fff" d="M0 170.7h512v170.6H0Z"></path>
      <path fill="#138808" d="M0 341.3h512V512H0Z"></path>
      <g stroke="#000080" fill="none">
        <circle cx="256" cy="256" r="66" strokeWidth="9"></circle>
        <path
          strokeWidth="4"
          d="M256 256 318.0 256.0M256 256 315.9 272.0M256 256 309.7 287.0M256 256 299.8 299.8M256 256 287.0 309.7M256 256 272.0 315.9M256 256 256.0 318.0M256 256 240.0 315.9M256 256 225.0 309.7M256 256 212.2 299.8M256 256 202.3 287.0M256 256 196.1 272.0M256 256 194.0 256.0M256 256 196.1 240.0M256 256 202.3 225.0M256 256 212.2 212.2M256 256 225.0 202.3M256 256 240.0 196.1M256 256 256.0 194.0M256 256 272.0 196.1M256 256 287.0 202.3M256 256 299.8 212.2M256 256 309.7 225.0M256 256 315.9 240.0"
        ></path>
      </g>
      <circle cx="256" cy="256" r="13" fill="#000080"></circle>
    </svg>
  )
}
