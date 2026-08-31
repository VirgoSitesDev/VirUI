"use client";

import { Button } from "@virgositesdev/ui/components/button";
import { CustomSendIcon as Icon, Modify } from "../../../packages/icons/src/icon";
import { HoverContent, HoverGroup, HoverTrigger } from "@virgositesdev/ui/components/hover-group";
import { Notification } from "@virgositesdev/ui/components/notification";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans gap-5 p-20">
      <Button variant="primary">Hello, Next.js!</Button>
      <Button variant="primary" requireConfirmation>Confirm Hello, Next.js!</Button>
      <Button variant="secondary">Hello, Next.js!</Button>
      <Button variant="secondary" requireConfirmation>Confirm Hello, Next.js!</Button>
      <Button variant="destructive" requireConfirmation={false}>Hello, Next.js!</Button>
      <Button variant="destructive">Confirm Hello, Next.js!</Button>
      <Button variant="generic">Hello, Next.js!</Button>
      <Button variant="generic" requireConfirmation>Confirm Hello, Next.js!</Button>
      <Button variant="generic-black">Hello, Next.js!</Button>
      <Button variant="generic-black" requireConfirmation>Confirm Hello, Next.js!</Button>
      <Button variant="icon"> <Icon /> </Button>
      <Button variant="icon" requireConfirmation> <Icon /> </Button>
      <Button variant="icon-square"><Icon /></Button>
      <Button variant="icon-square" requireConfirmation><Icon color="#3c3c3c" /></Button>
      <Button variant="ghost">Hello, Next.js!</Button>
      <Button variant="ghost" requireConfirmation confirmationText="conferma in maniera diversa!">Confirm Hello, Next.js!</Button>
      <HoverGroup>          
        <HoverTrigger>
          <div className="flex flex-row ring-1 p-4">
            Hover qui
            <HoverContent>Ciao coglione</HoverContent>
          </div>
        </HoverTrigger>
      </HoverGroup>
      <Notification
           title="New message"
           icon={<Modify color="#F20050" size={24} />}
           duration={0}
           action={ (dismiss) =>
                   <Button variant="primary" onClick={dismiss}>Go to chat</Button>
           }
       />
    </div>
  );
}
