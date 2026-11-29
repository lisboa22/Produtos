// Importa a classe File (para manipular arquivos) e o objeto Paths (que fornece caminhos padrão do sistema) do Expo
import { File, Paths } from "expo-file-system";

// Guarda só o NOME do arquivo (não o caminho completo), porque o caminho da
// pasta do app pode mudar entre atualizações. O caminho é montado na hora de exibir.

// Copia a imagem escolhida (que está em cache temporário) para a pasta permanente do app
export async function saveImage(tempUri: string): Promise<string> {
  // Usa uma expressão regular para extrair a extensão do arquivo (ex: png, jpg, jpeg) a partir do endereço temporário
  const match = tempUri.match(/\.(\w{3,4})(?:\?.*)?$/);
  // Se encontrar a extensão, usa ela; caso contrário, define "jpg" como padrão
  const extension = match ? match[1] : "jpg";
  // Gera um nome único para o arquivo combinando o prefixo "produto-" com o timestamp atual em milissegundos
  const fileName = `produto-${Date.now()}.${extension}`;

  // Cria uma referência ao arquivo de origem (que está na pasta temporária de cache do seletor de imagens)
  const source = new File(tempUri);
  // Cria uma referência para o destino dentro da pasta permanente de documentos do aplicativo
  const destination = new File(Paths.document, fileName);

  // Copia fisicamente o arquivo da pasta temporária para a pasta permanente do app
  await source.copy(destination);

  // Retorna apenas o nome do arquivo gerado para ser salvo junto aos dados do produto
  return fileName;
}

// Monta o endereço completo da imagem a partir do nome salvo
export function getImageUri(fileName: string): string {
  // Combina o diretório atual de documentos do app com o nome do arquivo e retorna sua URI completa para exibição
  return new File(Paths.document, fileName).uri;
}

// Apaga a imagem do produto removido, para não acumular arquivos
export function removeImage(fileName?: string): void {
  // Se o produto não tinha foto cadastrada (fileName indefinido ou vazio), encerra a função imediatamente
  if (!fileName) {
    return;
  }

  try {
    // Cria uma referência apontando para o arquivo dentro da pasta de documentos do app
    const file = new File(Paths.document, fileName);

    // Verifica se o arquivo realmente existe no dispositivo antes de tentar apagá-lo
    if (file.exists) {
      // Exclui permanentemente o arquivo de imagem do armazenamento
      file.delete();
    }
  } catch (error) {
    // Caso ocorra algum erro ao tentar apagar (ex: permissão ou arquivo bloqueado), apenas registra no console sem travar o app
    console.log(error);
  }
}