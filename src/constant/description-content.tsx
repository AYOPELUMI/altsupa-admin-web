import React from 'react'

const DescriptionContent = ({ description }: { description: string }) => {
    return (
        <p className='max-w-44 line-clamp-1 text-ellipsis'>{description}</p>
    )
}

export default DescriptionContent