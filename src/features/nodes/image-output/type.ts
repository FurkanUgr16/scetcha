export type Model = {
  id: string
  modelName: string
  modelType: 'textToImage' | 'imageEdit' | 'textToVideo' | 'imageToVideo'
  baseConst: number
  resolutionOptions?: {
    '1k': number
    '2k': number
    '4k': number
  }
}
