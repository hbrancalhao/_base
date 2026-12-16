# Mobile React Native (Expo + Nx)

Aplique também `dev-practices`. **Confira o `package.json` do app (caminho no perfil do projeto, §6) antes de codar:** versões de Expo, React Native e React, e se o projeto é Expo ou RN "bare". A "doc original" citada abaixo é `react_native_best_practices.md`, que descreve RN bare com Keychain, Context e `nx run-ios`. Os exemplos daqui assumem Expo com `@nx/expo`, React Navigation 7, **TanStack Query**, **Zustand**, `expo-secure-store`, `expo-image` e `@expo/vector-icons`. Siga o que está instalado; não introduza lib equivalente (Keychain, MMKV, Redux) sem combinar. Em app bare, aplique a regra com a lib que o projeto já usa.

## 1. Arquitetura e libs Nx

```
libs/mobile/
  domain/        entidades, interfaces (IXxx), schemas Zod — sem React, sem axios
  data-access/   repositories, query hooks (TanStack), stores (Zustand), api client
  feature-*/     telas + hooks de orquestração da feature
  ui/            componentes de apresentação + tema
  util/          funções puras
```

- Dependência: `feature → data-access → domain`; `ui` não conhece `data-access`; `domain` não importa nada de plataforma.
- DTO com decorators do backend é proibido no mobile; consuma interfaces e schemas de `shared/domain`.
- Import entre libs só pelo alias público (`@mobile/ui`). Não importe o barrel da própria lib dentro dela (ciclo; o exemplo da doc original `import { useTheme } from '@mobile/ui'` dentro de `libs/mobile/ui` é esse erro).

## 2. Componentes

- Function component + props com `interface XxxProps`; sem `React.FC` (tipa children implicitamente e atrapalha genéricos).
- `memo()` **só** quando o profiling ou o padrão de uso justifica (item de lista, filho de pai que re-renderiza muito). `memo` com prop callback instável não serve para nada.
- `displayName` em componente `memo`/`forwardRef` (o `forwardRef` é desnecessário no React 19: `ref` já é prop).
- `testID` em elemento interativo e em estados verificáveis.
- Estilo:
  - `StyleSheet.create` fora do componente;
  - estilo dinâmico só com o mínimo inline (`[styles.base, { color }]`) ou com uma factory memoizada por tema;
  - cores, espaçamentos e tipografia **só do tema**; hex solto no componente é proibido.
- `Pressable` (com `hitSlop`, `android_ripple`, estado `pressed`) em vez de `TouchableOpacity` em código novo. Alvo de toque ≥ 44–48dp.
- Acessibilidade: `accessibilityRole`, `accessibilityLabel` em botão de ícone, `accessibilityState={{ disabled, busy }}`. Respeite o font scaling (não fixe `allowFontScaling={false}` sem motivo).
- Safe area com `react-native-safe-area-context` (`useSafeAreaInsets`/`SafeAreaView` da lib, não do core).

## 3. Estado

| Tipo | Ferramenta |
|---|---|
| Estado de servidor (listas, detalhes, mutações) | **TanStack Query** (`useQuery`/`useMutation`, `queryKey` tipada por fábrica, `invalidateQueries` após mutação) |
| Estado global de cliente (sessão, preferências, UI cross-screen) | **Zustand** com selectors (`useStore(s => s.user)`), nunca o store inteiro |
| Estado local | `useState`/`useReducer` |
| Injeção de dependência leve (tema, client) | Context com `value` memoizado (`useMemo`) |

- **Não reimplemente cache de servidor com `useState` + `useEffect`.** O `useOrders` da doc original (fetch manual, sem cancelamento, sem cache) é o anti-padrão que o TanStack Query resolve.
- Context:
  - crie com `createContext<T | null>(null)`;
  - o hook lança erro se vier `null`;
  - `createContext({} as T)` torna o guard `if (!context)` código morto (bug da doc original).
- `useEffect` só para sincronizar com sistema externo. Valor derivado se calcula no render (ou `useMemo` se for caro). Todo effect com subscription, timer ou listener tem cleanup.
- `useCallback`/`useMemo` para estabilizar o que vai para filho memoizado ou para dependência de hook, não por reflexo.
- Hooks retornam objeto tipado (`UseXxxResult`) e tratam `isLoading`/`error`.

## 4. Navegação (React Navigation 7)

- Param lists tipadas (`RootStackParamList`) + `declare global { namespace ReactNavigation { interface RootParamList extends RootStackParamList {} } }`. Proibido `navigation: any`.
- Prefira a **API estática** do v7 (`createNativeStackNavigator({ screens })`) em código novo, se o repo já a usa; senão mantenha a dinâmica, sem misturar.
- Auth flow por renderização condicional de screens (`isSignedIn ? Main : Auth`), não com `navigate` imperativo após o login.
- Toda screen tem `name` não vazio e componente existente.
- Deep link configurado em `linking`, com params validados.

## 5. API e dados

- Um client axios (`baseURL` da config Expo/env, `timeout`, interceptors). Token lido do **`expo-secure-store`**. O 401 dispara um logout central (store), não um comentário "trigger logout".
- O repository devolve tipos de domínio; resposta validada com Zod na borda (`schema.parse`). Generic do axios não valida nada.
- Mensagens de erro de rede mapeadas para texto de usuário num ponto só.
- `AbortController` (ou o `signal` do TanStack Query) em request cancelável.

## 6. Segurança

- **Token, refresh e qualquer segredo: só `expo-secure-store`.** `AsyncStorage` é texto plano.
  - A doc original grava o token em AsyncStorage e, na mesma doc, manda usar secure storage: contradição.
  - Corrija sempre que encontrar.
- AsyncStorage só para preferência não sensível.
- Nada de segredo em `app.json`/`app.config`/bundle JS (tudo no bundle é público). Chave de API sensível fica no backend.
- Inputs validados com Zod (`react-hook-form` + `zodResolver` em formulários). Não logue token nem PII; remova `console.log` em produção.
- HTTPS obrigatório. Deep links não executam ação sensível sem confirmação e autenticação.

## 7. Performance

- Listas: `FlatList` (ou `FlashList`, se instalado) com `keyExtractor` estável, `renderItem` memoizado e item `memo`. `getItemLayout` só com altura realmente fixa.
  - Callback por item: passe `onPress={onOrderPress}` + id, **não** `() => onOrderPress(item)` dentro do `renderItem` (quebra o `memo` do item).
- Imagens com **`expo-image`** (cache, placeholder, `contentFit`, `transition`), não `Image` do core nem um "CachedImage" caseiro que não faz cache.
- Animações com `react-native-reanimated` (worklets na UI thread); nada de `Animated` JS para gesto contínuo.
- Trabalho pesado fora da janela de animação. Sem `console.log` em loop de render.
- Ícones com `@expo/vector-icons` (`react-native-vector-icons` direto está obsoleto nesse stack).

## 8. Tema

- Tokens (`colors`, `spacing`, `radius`, `typography`) tipados a partir de um objeto `as const`; o dark é derivado do light com override explícito.
- O tema segue `useColorScheme()` por padrão. O override do usuário vai para o store e é persistido; um `useState(colorScheme === 'dark')` ignora mudança do sistema depois do mount.
- Contraste AA nos dois temas.

## 9. Testes (Jest + @testing-library/react-native)

- Preset `jest-expo` (ou o configurado no repo). Teste ao lado do arquivo (`x.spec.tsx`).
- Consulta por acessibilidade primeiro (`getByRole('button', { name: 'Entrar' })`, `getByText`), `getByTestId` como fallback. Use `screen.*` em vez de desestruturar o `render`.
- `userEvent` (`userEvent.setup()` + `await user.press(...)`) em vez de `fireEvent` em código novo.
- Async: `await screen.findBy...` ou `waitFor` com **uma** asserção por bloco. Nada de `act` manual em volta de tudo.
- Hooks com `renderHook`; quem usa TanStack Query ganha um wrapper com `QueryClient` novo por teste (`retry: false`).
- Mock na fronteira: o módulo de API/repository (`jest.mock('@mobile/data-access/...')`) ou o MSW. Não mocke o hook que está sob teste.
- `jest.clearAllMocks()`/`clearMocks: true` entre testes. Fake timers com `jest.useFakeTimers()` + `await jest.advanceTimersByTimeAsync()`.
- Asserção específica. O "should show loading" da doc original desestrutura `getByTestId` e não o usa, e afirma só a ausência do texto: verifique o indicador (`getByRole('progressbar')`/`testID`).

## 10. Comandos (Nx + Expo)

Use os targets do `project.json` (`@nx/expo:*`). Confira com `nx show project mobile`. Os nomes típicos são `nx start mobile`, `nx run mobile:prebuild`, `nx run mobile:build` (EAS), `nx test <lib>` e `nx lint <lib>`. Os comandos `nx run-ios`/`build-ios` da doc original são do executor bare e podem não existir.

## Checklist de review mobile

- [ ] Fronteiras de lib respeitadas; domain sem React/axios; sem import do próprio barrel
- [ ] Estado de servidor em TanStack Query; global em Zustand com selector; context com value memoizado
- [ ] Navegação tipada; sem `any`; auth por render condicional
- [ ] Token só em SecureStore; nada sensível em log, bundle ou AsyncStorage
- [ ] Listas com key estável, `renderItem` memoizado e sem arrow por item; `expo-image`
- [ ] `Pressable`, `testID`, labels de acessibilidade, alvo ≥ 44dp, safe area
- [ ] Cores e espaçamento só do tema; dark mode verificado
- [ ] Testes por role/text, `userEvent`, `findBy`, QueryClient isolado, mocks resetados
- [ ] lint/test/build do affected verdes

## Anti-padrões que bloqueiam

Fetch em `useEffect` sem cancelamento nem cache; token em AsyncStorage; `createContext({} as T)`; value de provider recriado a cada render; `memo` + callback inline; `Image` sem cache em lista; `navigation: any`; hex hard-coded; `console.log` com payload de API; `useEffect` para derivar estado.
