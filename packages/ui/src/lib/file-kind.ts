/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 */

/**
 * @review - 2026-10-15
 * La logica di risoluzione vive in `@virgositesdev/icons/file-kind` (fonte
 * di verità): `packages/icons/src/file-icon.tsx` ne aveva bisogno e la
 * importava con un percorso relativo fuori pacchetto, nel verso opposto alla
 * dipendenza dichiarata (UI -> icone). La riesportazione mantiene
 * compatibili gli import esistenti da `@virgositesdev/ui/lib/file-kind`.
 */
export * from "@virgositesdev/icons/file-kind"
