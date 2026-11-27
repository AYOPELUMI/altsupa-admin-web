"use client"

import React from 'react'
import ChannelTable from './ChannelTable'
import { ChannelProvider } from './context/channelContextProvider'

const page = () => {
    return (
        <ChannelProvider>
            <ChannelTable />
        </ChannelProvider>
    )
}

export default page