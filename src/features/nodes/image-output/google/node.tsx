import { memo, useState } from 'react'
import { ImageNodeTemplate } from '../image-node-template'

import { googleModels } from './googleModels'
import type { Model } from '../type'

export const GoogleImageNode = memo(() => {
  const [selectedModel, setSelectedModel] = useState<Model>(googleModels[0])
  return (
    <ImageNodeTemplate model={selectedModel}>
      <h1>{selectedModel.modelName}</h1>
    </ImageNodeTemplate>
  )
})

GoogleImageNode.displayName = 'GoogleImageNode'
