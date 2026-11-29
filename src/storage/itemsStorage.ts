// Importa a biblioteca responsável por salvar dados de forma persistente (chave-valor) no dispositivo
import AsyncStorage from "@react-native-async-storage/async-storage";

// Chave nova: evita conflito com os dados antigos da lista de compras (@comprar:items)
// Define uma constante com o nome único da "gaveta" onde a lista de produtos será gravada
const ITEMS_STORAGE_KEY = "@produtos:items";

// Define e exporta a estrutura (tipagem TypeScript) de um produto salvo no armazenamento
export type ItemStorage = {
  id: number;
  name: string;
  description: string;
  quantity: number;
  price: number;
  // Nome do arquivo da foto salvo pelo imageStorage (opcional)
  image?: string;
};

// Cria um tipo derivado de ItemStorage omitindo o campo "id", pois o ID será gerado automaticamente ao cadastrar
export type NewItem = Omit<ItemStorage, "id">;

// Função assíncrona que busca e retorna todos os produtos salvos no AsyncStorage
async function get(): Promise<ItemStorage[]> {
  try {
    // Lê o conteúdo bruto (em formato texto/string) associado à chave definida
    const storage = await AsyncStorage.getItem(ITEMS_STORAGE_KEY);

    // Se houver dados salvos, converte a string JSON de volta para um array de objetos; senão, retorna um array vazio
    return storage ? JSON.parse(storage) : [];
  } catch (error) {
    // Lança um erro personalizado caso ocorra alguma falha na leitura do dispositivo
    throw new Error("ITEMS_GET: " + error);
  }
}

// Função assíncrona interna (não exportada) que sobrescreve a lista completa de produtos no AsyncStorage
async function save(items: ItemStorage[]): Promise<void> {
  try {
    // Converte o array de objetos para texto (JSON) e grava no dispositivo sob a chave ITEMS_STORAGE_KEY
    await AsyncStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    // Lança um erro personalizado caso ocorra alguma falha na gravação
    throw new Error("ITEMS_SAVE: " + error);
  }
}

// Função assíncrona que adiciona um novo produto à lista existente e retorna a lista atualizada
async function add(newItem: NewItem): Promise<ItemStorage[]> {
  // Busca a lista atual de produtos já salvos no armazenamento
  const items = await get();

  // id sequencial: maior id existente + 1
  // Percorre os itens existentes para encontrar o maior ID atual (começando em 0) e soma 1
  const nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  // Cria um novo array copiando todos os itens anteriores e adicionando o novo produto com o ID gerado no final
  const updatedItems = [...items, { id: nextId, ...newItem }];

  // Salva a nova lista atualizada no armazenamento local
  await save(updatedItems);

  // Retorna a lista completa já contendo o item recém-adicionado
  return updatedItems;
}

// Função assíncrona que remove um produto específico pelo seu ID e retorna a lista atualizada
async function remove(id: number): Promise<ItemStorage[]> {
  // Busca a lista atual de produtos salvos
  const items = await get();
  // Filtra a lista mantendo apenas os produtos cujo ID seja diferente do ID que se deseja excluir
  const updatedItems = items.filter((item) => item.id !== id);

  // Salva a lista filtrada (sem o item removido) no armazenamento local
  await save(updatedItems);

  // Retorna a lista atualizada
  return updatedItems;
}

// Agrupa e exporta apenas os métodos públicos que o restante do app poderá utilizar (escondendo a função interna "save")
export const itemsStorage = {
  get,
  add,
  remove,
};