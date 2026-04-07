# 即取 AtHand - 实施计划

本文档为 AI 开发者提供逐步实施指令，每一步均包含验证方法。

---

## 阶段一：项目初始化

### 1.1 创建 Expo 项目

**操作步骤：**
1. 在当前项目根目录（`C:\Project\at-hand-v2`）初始化 Expo 项目，项目名使用当前目录
2. 使用 TypeScript 模板创建项目
3. 安装项目依赖

**验证方法：**
- 执行 `npx expo --version` 确认 Expo CLI 可用
- 执行 `npx expo start --offline` 确认项目可在离线模式启动
- 确认 `package.json` 中包含 `expo`、`react`、`react-native` 依赖

### 1.2 配置 TypeScript

**操作步骤：**
1. 确认 `tsconfig.json` 存在且配置正确
2. 确认 `strict: true` 已启用
3. 在 `tsconfig.json` 中添加路径别名配置：
   - `@/*` 指向 `src/*`
4. 创建 `src` 目录结构

**验证方法：**
- 执行 `npx tsc --noEmit` 无报错
- 在 `src` 目录下创建 `test.ts`，写入 `const x: string = 1` 应报类型错误
- 执行 `npx tsc --noEmit` 应报类型错误

### 1.3 配置 ESLint 和 Prettier

**操作步骤：**
1. 安装 ESLint 相关依赖
2. 创建 `.eslintrc.json` 配置文件，继承 `expo` 和 `prettier` 配置
3. 创建 `.prettierrc` 配置文件
4. 配置 VS Code workspace 设置以自动格式化

**验证方法：**
- 在任意 `.ts` 或 `.tsx` 文件中故意引入格式错误，执行 `npx eslint .` 应报错
- 使用 VS Code 保存文件应自动格式化

### 1.4 配置 NativeWind

**操作步骤：**
1. 安装 NativeWind 及相关依赖
2. 在 `tailwind.config.js` 中配置 NativeWind
3. 在 `babel.config.js` 中添加 NativeWind 插件
4. 创建全局样式文件并导入

**验证方法：**
- 在任意组件中使用 Tailwind 类（如 `className="text-red-500"`）应生效
- 重新加载应用后样式应正确显示

---

## 阶段二：核心架构搭建

### 2.1 配置 Expo Router

**操作步骤：**
1. 安装 `expo-router`
2. 在 `app.json` 中添加 `expo-router` 相关配置，指定 `scheme` 为 `at-hand`
3. 创建 `src/app` 目录作为路由根目录
4. 创建基础页面：
   - `src/app/_layout.tsx` - 根布局
   - `src/app/index.tsx` - 首页
   - `src/app/search.tsx` - 搜索页
   - `src/app/trash.tsx` - 回收站
   - `src/app/settings.tsx` - 设置页
5. 更新 `package.json` 的 `main` 字段指向 `expo-router/entry`

**验证方法：**
- 启动应用后访问 `exp://localhost:8080/` 应显示首页
- 导航到 `exp://localhost:8080/search` 应显示搜索页
- 路由切换应无白屏

### 2.2 配置 Zustand 状态管理

**操作步骤：**
1. 安装 Zustand
2. 创建 `src/store` 目录
3. 创建 `src/store/documentStore.ts` - 文档状态管理
4. 创建 `src/store/settingsStore.ts` - 设置状态管理
5. 创建 `src/store/uiStore.ts` - UI 状态管理（如弹窗、加载状态）

**验证方法：**
- 创建一个测试组件，连接 `documentStore`，修改状态后应触发重新渲染
- 刷新应用后状态应重置（因无持久化）

### 2.3 配置 expo-sqlite 数据库

**操作步骤：**
1. 安装 `expo-sqlite`
2. 创建 `src/db` 目录
3. 创建 `src/db/database.ts` - 数据库初始化和连接管理
4. 创建 `src/db/schema.ts` - 表结构定义
5. 创建 `src/db/migrations.ts` - 数据库迁移逻辑
6. 在应用启动时初始化数据库

**验证方法：**
- 在控制台打印数据库路径，确认数据库文件已创建
- 查询 `sqlite_master` 表确认表结构存在
- 插入一条测试数据后能正确读取

### 2.4 配置 expo-secure-store 密钥管理

**操作步骤：**
1. 安装 `expo-secure-store`
2. 创建 `src/utils/crypto.ts` - 加密工具模块
3. 实现生成随机密钥的函数
4. 实现密钥存储和读取函数
5. 实现基于用户密码的密钥派生函数（使用 PBKDF2）

**验证方法：**
- 将测试字符串存储后重新读取，内容应一致
- 在 iOS 和 Android 上重新安装应用后，SecureStore 中的数据应保留
- 尝试读取不存在的 key 应返回 `null` 或 `undefined`

**验证方法：**
- 将测试字符串存储后重新读取，内容应一致
- 在 iOS 和 Android 上重新安装应用后，SecureStore 中的数据应保留
- 尝试读取不存在的 key 应返回 `null` 或 `undefined`

---

## 阶段三：数据模型与加密

### 3.1 定义 Document 数据模型

**操作步骤：**
1. 创建 `src/features/document/types.ts`
2. 定义 `Document` 接口，包含：
   - `id`: string（UUID）
   - `title`: string（加密存储）
   - `content`: string（加密存储）
   - `category`: DocumentCategory
   - `tags`: string[]
   - `attachments`: Attachment[]
   - `createdAt`: number
   - `updatedAt`: number
   - `lastUsedAt`: number | null
   - `isDeleted`: boolean（软删除标记）
3. 定义 `DocumentCategory` 枚举：ID_CARD, BANK_CARD, SOCIAL_SECURITY, DRIVER_LICENSE, CONTRACT, ADDRESS, OTHER
4. 定义 `Attachment` 接口：包含 id、文件名、文件路径、文件类型

**验证方法：**
- 创建 TypeScript 测试文件，使用不正确类型的字段赋值应报错
- 使用 `JSON.stringify` 序列化文档对象后能正确还原

### 3.2 实现 AES-256 加密模块

**操作步骤：**
1. 安装第三方 AES 加密库（如 `react-native-aes-crypto` 或 `crypto-js`）
2. 创建 `src/utils/encryption.ts` - 加密解密核心逻辑
3. 实现 `encrypt(plaintext: string, key: string): string` 函数
4. 实现 `decrypt(ciphertext: string, key: string): string` 函数
5. 实现 `generateEncryptionKey(): string` 函数

**验证方法：**
- 加密后字符串长度应大于原始字符串
- 加密后的字符串与原文应完全不同
- 使用相同密钥加密同一内容，每次结果应不同（IV 不同）
- 解密后应还原为原始内容
- 使用错误密钥解密应返回乱码或报错

### 3.3 实现文档 Repository

**操作步骤：**
1. 创建 `src/features/document/documentRepository.ts`
2. 实现 `createDocument(doc: Omit<Document, 'id'>)` - 创建文档
3. 实现 `getDocument(id: string)` - 获取单个文档（排除已删除）
4. 实现 `updateDocument(id: string, updates: Partial<Document>)` - 更新文档
5. 实现 `softDeleteDocument(id: string)` - 软删除（设置 isDeleted=true）
6. 实现 `restoreDocument(id: string)` - 恢复已删除文档
7. 实现 `permanentDeleteDocument(id: string)` - 永久删除
8. 实现 `listDocuments(category?: DocumentCategory)` - 列出文档（排除已删除）
9. 实现 `listDeletedDocuments()` - 列出回收站中的文档
10. 实现 `searchDocuments(query: string)` - 搜索文档

**验证方法：**
- 创建文档后，通过 ID 能正确获取，字段应匹配
- 更新文档后，getDocument 返回的数据应包含更新
- 软删除后，getDocument 应返回 null，但回收站能查到
- 恢复后，getDocument 应再次返回文档
- 搜索功能应支持模糊匹配标题和内容

### 3.4 实现最近使用排序

**操作步骤：**
1. 在 `documentRepository.ts` 中添加 `markAsUsed(id: string)` 函数
2. 修改 `listDocuments` 支持按 `lastUsedAt` 降序排序
3. 在文档被查看或复制时自动调用 `markAsUsed`

**验证方法：**
- 创建 5 个文档后，访问其中一个，其 `lastUsedAt` 应更新
- 重新列出文档时，最近访问的应排在最前

---

## 阶段四：核心 UI 组件

### 4.1 创建主题配置

**操作步骤：**
1. 创建 `src/theme/colors.ts` - 颜色配置
2. 创建 `src/theme/spacing.ts` - 间距配置
3. 创建 `src/theme/typography.ts` - 字体配置
4. 创建 `src/theme/index.ts` - 统一导出
5. 定义暗色模式支持的颜色变量

**验证方法：**
- 导入主题配置应无报错
- 颜色值应为有效的 hex 或 rgb 格式

### 4.2 创建基础 Button 组件

**操作步骤：**
1. 创建 `src/components/ui/Button.tsx`
2. 支持 variants：`primary`、`secondary`、`danger`、`ghost`
3. 支持 sizes：`sm`、`md`、`lg`
4. 支持 `disabled` 和 `loading` 状态
5. 支持 `onPress` 事件

**验证方法：**
- 渲染不同 variants 应显示不同样式
- 设置 `disabled={true}` 后点击应无反应
- 设置 `loading={true}` 应显示加载指示器

### 4.3 创建基础 Input 组件

**操作步骤：**
1. 创建 `src/components/ui/Input.tsx`
2. 支持 `label`、`placeholder`、`value`、`onChangeText`
3. 支持 `secureTextEntry` 密码输入模式
4. 支持 `error` 错误状态显示
5. 支持 `multiline` 多行输入

**验证方法：**
- 输入文字后 `onChangeText` 应正确回调
- 设置 `secureTextEntry={true}` 后输入应显示为圆点
- 设置 `error` 后应显示错误提示

### 4.4 创建 DocumentCard 组件

**操作步骤：**
1. 创建 `src/components/document/DocumentCard.tsx`
2. 显示文档标题、分类图标、更新时间
3. 支持点击事件回调
4. 支持长按显示操作菜单
5. 使用 `Pressable` 替代 `Touchable` 以支持高级按压反馈

**验证方法：**
- 传入不同文档数据应正确显示
- 点击应触发 `onPress` 回调
- 长按应触发 `onLongPress` 回调

### 4.5 创建 CategoryChip 组件

**操作步骤：**
1. 创建 `src/components/ui/CategoryChip.tsx`
2. 显示分类名称和对应图标
3. 支持 `selected` 选中状态
4. 支持点击切换选中状态

**验证方法：**
- 传入不同 category 应显示对应图标
- 设置 `selected={true}` 应有视觉区分

### 4.6 创建 EmptyState 组件

**操作步骤：**
1. 创建 `src/components/ui/EmptyState.tsx`
2. 支持自定义图标、标题、描述
3. 支持可选的操作按钮

**验证方法：**
- 不传任何 props 应显示默认空状态
- 自定义内容应正确显示

---

## 阶段五：首页实现

### 5.1 实现首页布局

**操作步骤：**
1. 在 `src/app/index.tsx` 创建首页
2. 添加顶部标题栏
3. 添加搜索入口按钮
4. 添加分类横向滚动列表
5. 添加最近使用文档列表
6. 添加右下角新建按钮（FAB）

**验证方法：**
- 首页应显示标题 "即取"
- 分类列表应水平滚动
- 文档列表应垂直滚动
- FAB 按钮应在右下角固定位置

### 5.2 实现首页搜索入口

**操作步骤：**
1. 点击搜索入口应导航到搜索页
2. 搜索页应显示搜索框并自动聚焦
3. 应显示最近搜索词（从 UI Store 读取）

**验证方法：**
- 点击搜索入口应跳转至 `/search` 路由
- 搜索页加载后键盘应自动弹出
- 搜索框应可见并可输入

### 5.3 实现分类筛选

**操作步骤：**
1. 点击分类 chip 应筛选文档列表
2. 选中的分类应有视觉区分
3. 筛选结果应仅显示该分类的文档
4. 再次点击同一分类应取消筛选，显示全部

**验证方法：**
- 点击 "身份证" 分类后，列表应仅显示身份证类文档
- 再次点击 "身份证" 后，应显示全部文档

### 5.4 实现最近使用列表

**操作步骤：**
1. 从 documentStore 读取文档列表
2. 按 `lastUsedAt` 降序排列
3. 显示前 10 条记录
4. 每个卡片应显示标题、分类、更新时间

**验证方法：**
- 无文档时显示空状态组件
- 有文档时按最近访问排序显示
- 新访问的文档应出现在列表顶部

### 5.5 实现新建按钮

**操作步骤：**
1. 添加浮动操作按钮
2. 点击后导航到新建页 `/new`
3. 添加点击动画反馈

**验证方法：**
- 点击 FAB 应导航到 `/new`
- 按钮应始终可见且可点击

---

## 阶段六：搜索功能

### 6.1 实现搜索页面布局

**操作步骤：**
1. 在 `src/app/search.tsx` 创建搜索页
2. 添加返回按钮
3. 添加搜索输入框
4. 添加取消按钮
5. 添加搜索结果列表

**验证方法：**
- 进入搜索页应显示搜索框
- 返回按钮应可见
- 键盘应自动弹出

### 6.2 实现搜索逻辑

**操作步骤：**
1. 在 documentRepository 中确认 `searchDocuments` 支持模糊匹配
2. 搜索关键词应匹配文档标题和内容
3. 搜索结果应高亮匹配词
4. 空搜索时应显示全部文档

**验证方法：**
- 输入 "身份" 应返回标题或内容包含 "身份" 的文档
- 输入 "123" 应返回证件号包含 "123" 的文档
- 空搜索应显示所有文档

### 6.3 实现搜索历史

**操作步骤：**
1. 在 uiStore 中添加 `recentSearches` 状态
2. 搜索时将关键词添加到历史记录
3. 显示最近 5 条搜索历史
4. 点击历史词条应自动填充搜索框
5. 可清除单条或全部历史

**验证方法：**
- 搜索后返回首页，再次进入搜索页应显示该搜索词
- 点击历史词条应自动执行搜索
- 清除历史后应不再显示

---

## 阶段七：文档详情与编辑

### 7.1 创建文档详情页

**操作步骤：**
1. 在 `src/app/document/[id].tsx` 创建动态路由
2. 从 URL 参数获取文档 ID
3. 加载并显示文档内容
4. 显示文档分类、标签、附件
5. 添加删除按钮（软删除至回收站）
6. 添加恢复按钮（仅在回收站中显示）

**验证方法：**
- 访问 `/document/xxx` 应显示对应文档
- 文档内容应正确解密显示
- 分类和标签应正确显示
- 删除后文档应进入回收站

### 7.2 实现一键复制功能

**操作步骤：**
1. 安装 `expo-clipboard`
2. 在文档详情页添加复制按钮
3. 点击复制后使用 Clipboard API 复制内容
4. 显示复制成功提示
5. 更新文档的 `lastUsedAt` 时间戳

**验证方法：**
- 点击复制按钮后，剪贴板内容应与显示内容一致
- 应显示 "已复制" 提示
- 短时间内再次打开同一文档，`lastUsedAt` 应更新

### 7.3 创建文档编辑页

**操作步骤：**
1. 在 `src/app/document/[id]/edit.tsx` 创建编辑页
2. 加载文档现有数据
3. 提供表单编辑标题、内容、分类、标签
4. 添加保存和取消按钮
5. 保存时更新数据库

**验证方法：**
- 编辑页应预填充现有数据
- 修改后保存应更新数据库
- 返回详情页应显示更新后的内容

### 7.4 创建新建文档页

**操作步骤：**
1. 在 `src/app/new.tsx` 创建新建页
2. 添加分类选择器
3. 添加标题和内容输入框
4. 添加标签输入
5. 添加附件上传按钮
6. 添加保存按钮

**验证方法：**
- 保存后应自动返回首页
- 新文档应出现在列表顶部

### 7.5 创建回收站页

**操作步骤：**
1. 在 `src/app/trash.tsx` 创建回收站页
2. 从 documentStore 读取 `isDeleted=true` 的文档
3. 显示已删除文档列表
4. 支持恢复文档（还原 isDeleted=false）
5. 支持永久删除
6. 添加清空回收站按钮

**验证方法：**
- 删除的文档应出现在回收站
- 恢复后文档应重新出现在首页
- 永久删除后文档应彻底消失

---

## 阶段八：设置功能

### 8.1 实现设置页布局

**操作步骤：**
1. 在 `src/app/settings.tsx` 创建设置页
2. 添加安全设置区块（PIN 码、生物识别）
3. 添加数据管理区块（导出、导入、清除）
4. 添加关于区块（版本、隐私政策）

**验证方法：**
- 设置页应显示各设置区块
- 各设置项应可交互

### 8.2 实现 PIN 码功能

**操作步骤：**
1. 添加 PIN 码开关设置
2. 开启时引导用户设置 4-6 位 PIN
3. 设置 PIN 后确认一次
4. 存储加密后的 PIN 到 SecureStore
5. 开启 PIN 后，应用冷启动时要求输入 PIN

**验证方法：**
- 设置 PIN 后重启应用，应要求输入 PIN
- 输入正确 PIN 应解锁
- 输入错误 PIN 应提示错误

### 8.3 实现生物识别功能

**操作步骤：**
1. 检查设备是否支持生物识别
2. 添加生物识别开关
3. 开启后使用 `expo-local-authentication` 进行认证
4. 认证成功后解锁应用

**验证方法：**
- 在支持的设备上，应能开启生物识别
- 开启后冷启动应调用生物识别
- 认证失败应有错误提示

### 8.4 实现剪贴板自动清除

**操作步骤：**
1. 添加剪贴板清除开关
2. 开启后，复制内容后 30 秒自动清除剪贴板
3. 使用 `setTimeout` 定时清除

**验证方法：**
- 开启功能后复制内容
- 等待 30 秒后，剪贴板内容应被清除

---

## 阶段九：附件功能

### 9.1 实现图片选择

**操作步骤：**
1. 安装 `expo-image-picker`
2. 添加选择图片按钮
3. 选择后保存到应用目录
4. 生成缩略图用于预览

**验证方法：**
- 点击选择图片应打开相册
- 选择图片后应保存到本地
- 图片应能在列表中显示预览

### 9.2 实现图片预览

**操作步骤：**
1. 创建图片预览组件
2. 点击附件缩略图时全屏预览
3. 支持缩放和关闭

**验证方法：**
- 点击缩略图应打开全屏预览
- 应支持手势缩放
- 点击关闭应返回列表

### 9.3 实现文件管理

**操作步骤：**
1. 使用 `expo-file-system` 管理附件存储
2. 删除文档时同时删除关联附件
3. 实现附件清理功能（删除孤立文件）

**验证方法：**
- 删除带附件的文档后，附件文件应被删除
- 应用存储目录中不应有孤立文件

---

## 阶段十：测试与优化

### 10.1 编写单元测试

**操作步骤：**
1. 安装 Jest 和测试相关依赖
2. 创建 `src/__tests__` 目录
3. 为以下模块编写测试：
   - `encryption.ts` - 加密解密测试
   - `documentRepository.ts` - CRUD 测试
   - 各 store 的状态管理测试

**验证方法：**
- 执行 `npm test` 所有测试应通过
- 加密测试应验证加密解密往返一致性

### 10.2 性能优化验证

**操作步骤：**
1. 使用 `React.memo` 包装静态组件
2. 使用 `useMemo` 缓存计算结果
3. 使用 `FlatList` 的 `keyExtractor` 和 `getItemLayout`
4. 实现图片懒加载

**验证方法：**
- 使用 React DevTools 确认无不必要的重新渲染
- FlatList 滚动应流畅，无明显卡顿
- 图片加载应渐进显示，不阻塞列表滚动

### 10.3 构建验证

**操作步骤：**
1. 执行 `npx expo prebuild` 生成原生项目
2. 使用 Xcode 构建 iOS（需 Mac）
3. 使用 Android Studio 构建 Android
4. 生成 APK 和 IPA 安装包

**验证方法：**
- `npx expo prebuild` 应成功完成
- iOS 构建应生成 `.app` 文件
- Android 构建应生成 `.apk` 文件
- 安装包应能正常安装和运行

---

## 阶段十一：上线准备

### 11.1 配置应用图标和启动屏

**操作步骤：**
1. 准备 1024x1024 应用图标
2. 使用 `expo-splash-screen` 配置启动屏
3. 配置 `app.json` 中的图标和启动屏路径
4. 在 iOS 和 Android 上分别配置

**验证方法：**
- 启动应用时应显示自定义启动屏
- 应用图标应正确显示

### 11.2 配置权限

**操作步骤：**
1. 在 `app.json` 中声明所需权限：
   - 相机权限（拍照扫描）
   - 相册权限（选择图片）
   - 指纹/面容权限
2. iOS 配置 `Info.plist`
3. Android 配置 `AndroidManifest.xml`

**验证方法：**
- 在真机上测试，权限请求应正确弹出
- 拒绝权限后功能应优雅降级

### 11.3 最终验收

**操作步骤：**
1. 在真机上完整测试核心流程：
   - 创建文档 → 保存 → 搜索 → 复制 → 查看详情
2. 测试安全流程：设置 PIN → 重启 → 解锁
3. 测试附件流程：添加图片 → 预览 → 删除文档
4. 确认无崩溃和严重错误

**验证方法：**
- 所有核心功能在真机上应正常工作
- 无 JavaScript 异常
- 无原生层崩溃

---

## 附录：项目命令参考

| 命令 | 说明 |
|------|------|
| `npx expo start` | 启动开发服务器 |
| `npx expo start --offline` | 离线模式启动 |
| `npx expo run:ios` | iOS 真机运行 |
| `npx expo run:android` | Android 真机运行 |
| `npx expo prebuild` | 生成原生项目 |
| `npx expo build:ios` | 构建 iOS（需 EAS） |
| `npx expo build:android` | 构建 Android（需 EAS） |
| `npx tsc --noEmit` | TypeScript 类型检查 |
| `npx eslint .` | ESLint 检查 |
| `npm test` | 运行单元测试 |
