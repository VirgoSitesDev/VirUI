"use client"

import * as React from "react"
import { Avatar } from "@virgositesdev/ui/components/avatar"
import { Profile } from "@virgositesdev/icons/icon"

/**
 * L'anteprima del caso "foto modificabile".
 *
 * Serve un componente a parte perché il badge di modifica compare solo con
 * `canEdit && onPicChange`: senza un gestore il controllo non farebbe nulla, e
 * infatti l'Avatar non lo disegna. Ma `onPicChange` è una funzione, e le pagine
 * .mdx sono Server Component — non possono passarne una a un componente client.
 *
 * Quindi il gestore vive qui, dentro un client component, e mostra il caso vero
 * invece di un `canEdit` inerte: si sceglie un file e l'anteprima cambia
 * davvero, con l'immagine già ritagliata a quadrato da `cropToSquare`.
 */
export function AvatarEditDemo() {
  const [imageUrl = "https://yt3.googleusercontent.com/ytc/AIdro_kr6K99mtSewtdpf_F7xWQjJs0_KyYfbCjlGMRHD38MEA=s160-c-k-c0x00ffffff-no-rj", setImageUrl] = React.useState<string | undefined>()

  // L'URL creato per l'anteprima va revocato, o resta appeso in memoria
  // finché non si lascia la pagina.
  React.useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl)
    }
  }, [imageUrl])

  return (
    <Avatar
      canEdit
      fallBack={<Profile />}
      imageUrl={imageUrl}
      name="Riccardo"
      onPicChange={(file) => setImageUrl(URL.createObjectURL(file))}
    />
  )
}
