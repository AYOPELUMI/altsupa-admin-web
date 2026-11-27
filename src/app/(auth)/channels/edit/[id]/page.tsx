"use client"

import { ChannelProvider } from "../../context/channelContextProvider";
import { ChannelUpdateForm } from "./form/EditChannelForm";


export default function Page() {
    return (<ChannelProvider>
        <ChannelUpdateForm />
    </ChannelProvider>)
}