import React, { SVGProps } from 'react'

export default function FlagRu(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 512 512"
      {...props}
    >
      <path fill="#fff" d="M0 0h512v171H0Z"></path>
      <path fill="#0039a6" d="M0 171h512v170H0Z"></path>
      <path fill="#d52b1e" d="M0 341h512v171H0Z"></path>
    </svg>
  )
}
