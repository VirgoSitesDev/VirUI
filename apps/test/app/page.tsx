import { Button } from "@packages/ui/components/button";
import { CustomSendIcon as Icon } from "../../../packages/icons/src/icon";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans gap-5">
      <Button variant="primary">Hello, Next.js!</Button>
      <Button variant="secondary">Hello, Next.js!</Button>
      <Button variant="destructive">Hello, Next.js!</Button>
      <Button variant="outline-destructive">Hello, Next.js!</Button>
      <Button variant="generic">Hello, Next.js!</Button>
      <Button variant="generic-black">Hello, Next.js!</Button>
      <Button variant="icon"> <Icon /> </Button>
      <Button variant="icon-square">Hello, Next.js!</Button>
      <Button variant="ghost">Hello, Next.js!</Button>
    </div>
  );
}
