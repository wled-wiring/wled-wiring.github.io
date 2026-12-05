# Component template updates in saved diagrams

## Basis
- Every node stores a full copy of its component data (`node.data`, incl. `image.url` and handles). Old diagrams therefore keep their old look as long as the referenced images stay in `public/`. Raster images are never deleted.
- `src/utils/componentTemplateUpdates.ts` compares a node with the current catalog entry (by `technicalID`; handles by `hid`, fields by `technicalID`; user values stay) and merges changes on request.

## Dialog when a diagram is loaded
- Triggers: autosave restore, file open (sidebar), shared link, change of a local component in another tab.
- All triggers go through `askForComponentTemplateUpdates` in `App.tsx`. The sidebar only sends a request via `src/utils/componentUpdateRequestStore.ts`.
- Text: number of components; if a change touches `image.*` or handle geometry (`x`, `y`, `xalign`, `yalign`, `width`, `height`, `postype`), an extra hint says that pins may have moved and wires will be highlighted.
- "Update all" updates exactly the offered nodes (one undo snapshot).

## "Do not update" is remembered per diagram
- On skip, each offered node gets `templateUpdateSkippedHash` = FNV-1a hash of the current catalog entry (JSON).
- The key lives in `node.data`, so it is saved in exports, autosave and shared links. It is ignored when comparing with the template.
- The dialog asks again only for nodes whose catalog entry changed since (hash differs).
- A single node can still be updated in its info popover ("Update this component"). Updating removes the key.

## Highlighting moved wires
- After an update (all or single), the rendered wire end (`getRenderedWireEndpoint`, same formula as the wires) is compared before and after for every wire at an updated node. Wires whose end moved get `componentUpdateHighlighted` (pink glow in `EditableWire.tsx`).
- Intermediate wire points are not moved; the first/last segment may run diagonally and the user adjusts it.
- A notification lists the number of highlighted wires; "Remove highlight" or closing it clears the mark.
- The flag is transient: excluded from dirty/save fingerprints and removed when a diagram is parsed (`diagramModel.ts`).
- Known limit: repeated handles (`repeatedHandleArray`) are recomputed while rendering, so their movement is not detected right after the update. None of the components changed by the SVG switch (2026-12) uses repeated handles.
