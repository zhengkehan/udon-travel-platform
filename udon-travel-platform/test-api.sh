# ┌──────────────────────────────────────────────┐
# │  乌东文旅平台 — 端到端测试手册                 │
# │  端口 7001 | MySQL udon_travel | Redis db0    │
# └──────────────────────────────────────────────┘

# ========================================
# 第零步：初始化测试数据
# ========================================

# 1. 创建测试用户（UUID 由 MySQL 生成）
mysql -u root -p012225 udon_travel <<'SQL'
INSERT INTO user (id, openid, nickname, avatar, is_admin, create_time) VALUES
(UUID(), 'wx_openid_alice_001', '旅行达人Alice', 'https://cdn.udon.com/avatar/alice.png', 0, NOW()),
(UUID(), 'wx_openid_bob_002',   '背包客Bob',     'https://cdn.udon.com/avatar/bob.png',   0, NOW()),
(UUID(), 'wx_openid_admin_999', '管理员老王',     'https://cdn.udon.com/avatar/admin.png',  1, NOW());

SELECT id, openid, nickname, is_admin FROM user;
SQL

# 2. 创建三条旅游线路（不同价位）
mysql -u root -p012225 udon_travel <<'SQL'
INSERT INTO travel_line (id, name, description, adult_price, child_price, stock, departure_date, cover_image, status, create_time, update_time) VALUES
(UUID(),
 '桂林山水·3日精品游',
 '乘竹筏游漓江，看象鼻山，逛阳朔西街，赏龙脊梯田。全程四星酒店，含2早4正餐，纯玩0购物。',
 1280.00, 680.00, 100, '2026-08-15',
 'https://cdn.udon-travel.com/guilin.jpg', 1, NOW(), NOW()),

(UUID(),
 '北京故宫长城·2日研学',
 '专业讲解故宫六百年风云，登八达岭长城做英雄好汉。含故宫+长城门票、一晚四合院住宿。',
 880.00, 480.00, 60, '2026-07-20',
 'https://cdn.udon-travel.com/beijing.jpg', 1, NOW(), NOW()),

(UUID(),
 '西安兵马俑·2日亲子游',
 '探秘兵马俑博物馆，穿汉服学秦礼，夜游大唐不夜城。一价全包，亲子首选。',
 1580.00, 880.00, 30, '2026-09-01',
 'https://cdn.udon-travel.com/xian.jpg', 0, NOW(), NOW());  -- 这条是下架状态

SELECT id, name, adult_price, child_price, stock, status FROM travel_line;
SQL


# ========================================
# 第一步：提取 UUID 到 shell 变量
# ========================================

# 运行下面整个代码块（bash）
# ----- 复制从这里开始 -----
LINE1_ID=$(mysql -u root -p012225 -N -e "SELECT id FROM udon_travel.travel_line WHERE name LIKE '桂林山水%' LIMIT 1")
LINE2_ID=$(mysql -u root -p012225 -N -e "SELECT id FROM udon_travel.travel_line WHERE name LIKE '北京故宫%' LIMIT 1")
LINE3_ID=$(mysql -u root -p012225 -N -e "SELECT id FROM udon_travel.travel_line WHERE name LIKE '西安兵马俑%' LIMIT 1")
USER1_ID=$(mysql -u root -p012225 -N -e "SELECT id FROM udon_travel.user WHERE openid='wx_openid_alice_001' LIMIT 1")
USER2_ID=$(mysql -u root -p012225 -N -e "SELECT id FROM udon_travel.user WHERE openid='wx_openid_bob_002'   LIMIT 1")
ADMIN_ID=$(mysql -u root -p012225 -N -e "SELECT id FROM udon_travel.user WHERE openid='wx_openid_admin_999' LIMIT 1")

echo "=== 变量已就绪 ==="
echo "阳朔线路: $LINE1_ID"
echo "北京线路: $LINE2_ID"
echo "西安线路 (下架): $LINE3_ID"
echo "用户Alice: $USER1_ID"
echo "用户Bob:   $USER2_ID"
echo "管理员:   $ADMIN_ID"
# ----- 复制到这里结束 -----


# ========================================
# 第二步：小程序端 — 线路浏览
# ========================================

BASE_URL="http://127.0.0.1:7001"

# 2.1 线路列表（默认第1页，每页10条，只看上架）
echo "========== 2.1 线路列表 =========="
curl -s "${BASE_URL}/app/line/list?page=1&pageSize=10" | python -m json.tool
# 预期: code=200, data.list 有2条（桂林+北京，西安已下架不会出现），total=2

# 2.2 带关键词搜索
echo "========== 2.2 搜索'北京' =========="
curl -s "${BASE_URL}/app/line/list?page=1&pageSize=10&keyword=北京" | python -m json.tool
# 预期: total=1, list[0].name 包含"北京"

# 2.3 线路详情
echo "========== 2.3 桂林线路详情 =========="
curl -s "${BASE_URL}/app/line/detail?id=${LINE1_ID}" | python -m json.tool
# 预期: data.name="桂林山水·3日精品游", data.stock=100

# 2.4 查下架线路 → 应该报错
echo "========== 2.4 查下架线路（预期报错） =========="
curl -s "${BASE_URL}/app/line/detail?id=${LINE3_ID}" | python -m json.tool
# 预期: 抛异常，未包装成 {code,data,message}（undefined 时中间件不处理）

# 2.5 分页验证（pageSize=1，应返回 totalPages=2）
echo "========== 2.5 分页验证 pageSize=1 =========="
curl -s "${BASE_URL}/app/line/list?page=1&pageSize=1" | python -m json.tool
# 预期: total=2, totalPages=2, list.length=1


# ========================================
# 第三步：小程序端 — 下单流程
# ========================================

# 3.1 正常下单：Alice 买2张成人票
echo "========== 3.1 正常下单 =========="
curl -s -X POST "${BASE_URL}/app/order/create" \
  -H "Content-Type: application/json" \
  -d "{
    \"lineId\": \"${LINE1_ID}\",
    \"userId\": \"${USER1_ID}\",
    \"ticketType\": 1,
    \"quantity\": 2,
    \"contactName\": \"张丽\",
    \"contactPhone\": \"13800138001\"
  }" | python -m json.tool
# 预期: code=200, data.orderNo=UD2026..., data.totalAmount=2560.00, data.status=0
ORDER1_NO=$(curl -s -X POST "${BASE_URL}/app/order/create" -H "Content-Type: application/json" \
  -d "{\"lineId\":\"${LINE1_ID}\",\"userId\":\"${USER1_ID}\",\"ticketType\":1,\"quantity\":1,\"contactName\":\"张丽\",\"contactPhone\":\"13800138001\"}" | python -c "import sys,json; print(json.load(sys.stdin)['data']['orderNo'])")
echo "订单号: $ORDER1_NO"

# 3.2 儿童票下单
echo "========== 3.2 儿童票下单 =========="
curl -s -X POST "${BASE_URL}/app/order/create" \
  -H "Content-Type: application/json" \
  -d "{
    \"lineId\": \"${LINE1_ID}\",
    \"userId\": \"${USER1_ID}\",
    \"ticketType\": 2,
    \"quantity\": 1,
    \"contactName\": \"张丽\",
    \"contactPhone\": \"13800138001\"
  }" | python -m json.tool
# 预期: totalAmount=680.00（1张儿童票×680元）

# 3.3 Bob 买北京线路
echo "========== 3.3 Bob买北京线路 =========="
curl -s -X POST "${BASE_URL}/app/order/create" \
  -H "Content-Type: application/json" \
  -d "{
    \"lineId\": \"${LINE2_ID}\",
    \"userId\": \"${USER2_ID}\",
    \"ticketType\": 1,
    \"quantity\": 3,
    \"contactName\": \"李伟\",
    \"contactPhone\": \"13912345678\"
  }" | python -m json.tool
# 预期: totalAmount=2640.00（3张成人票×880元）

# 3.4 超库存下单 → 应报错
echo "========== 3.4 超库存下单（预期报错） =========="
curl -s -X POST "${BASE_URL}/app/order/create" \
  -H "Content-Type: application/json" \
  -d "{
    \"lineId\": \"${LINE2_ID}\",
    \"userId\": \"${USER2_ID}\",
    \"ticketType\": 1,
    \"quantity\": 9999,
    \"contactName\": \"李伟\",
    \"contactPhone\": \"13912345678\"
  }" | python -m json.tool
# 预期: 抛异常 "库存不足"

# 3.5 对下架线路下单 → 应报错
echo "========== 3.5 对下架线路下单（预期报错） =========="
curl -s -X POST "${BASE_URL}/app/order/create" \
  -H "Content-Type: application/json" \
  -d "{
    \"lineId\": \"${LINE3_ID}\",
    \"userId\": \"${USER1_ID}\",
    \"ticketType\": 1,
    \"quantity\": 1,
    \"contactName\": \"测试\",
    \"contactPhone\": \"13800138000\"
  }" | python -m json.tool
# 预期: 抛异常 "线路不存在或已下架"

# 3.6 参数校验失败 → 手机号格式错误
echo "========== 3.6 手机号格式错误 =========="
curl -s -X POST "${BASE_URL}/app/order/create" \
  -H "Content-Type: application/json" \
  -d "{
    \"lineId\": \"${LINE1_ID}\",
    \"userId\": \"${USER1_ID}\",
    \"ticketType\": 1,
    \"quantity\": 1,
    \"contactName\": \"测试\",
    \"contactPhone\": \"12345678901\"
  }" | python -m json.tool
# 预期: 参数校验失败（手机号不是1[3-9]开头）

# 3.7 缺失必填字段
echo "========== 3.7 缺失contactName =========="
curl -s -X POST "${BASE_URL}/app/order/create" \
  -H "Content-Type: application/json" \
  -d "{
    \"lineId\": \"${LINE1_ID}\",
    \"userId\": \"${USER1_ID}\",
    \"ticketType\": 1,
    \"quantity\": 1,
    \"contactPhone\": \"13800138000\"
  }" | python -m json.tool
# 预期: 参数校验失败


# ========================================
# 第四步：小程序端 — 我的订单
# ========================================

# 4.1 Alice 的订单
echo "========== 4.1 Alice的订单 =========="
curl -s "${BASE_URL}/app/order/my?userId=${USER1_ID}&page=1&pageSize=10" | python -m json.tool
# 预期: total>=2（两张订单），每条含 travelLine 对象

# 4.2 Bob 的订单
echo "========== 4.2 Bob的订单 =========="
curl -s "${BASE_URL}/app/order/my?userId=${USER2_ID}&page=1&pageSize=10" | python -m json.tool
# 预期: total=1

# 4.3 按状态筛选 — Alice 的待支付订单
echo "========== 4.3 Alice待支付 =========="
curl -s "${BASE_URL}/app/order/my?userId=${USER1_ID}&page=1&pageSize=10&status=0" | python -m json.tool
# 预期: 全为 status=0


# ========================================
# 第五步：管理端 — 线路管理
# ========================================

# 5.1 查看全部线路（含下架的西安线路）
echo "========== 5.1 管理端全部线路 =========="
curl -s "${BASE_URL}/admin/line/list?page=1&pageSize=10" | python -m json.tool
# 预期: total=3（桂林+北京+西安）

# 5.2 按状态筛选下架线路
echo "========== 5.2 只看下架线路 =========="
curl -s "${BASE_URL}/admin/line/list?page=1&pageSize=10&status=0" | python -m json.tool
# 预期: total=1，name 是"西安兵马俑"

# 5.3 创建新线路
echo "========== 5.3 创建新线路 =========="
curl -s -X POST "${BASE_URL}/admin/line/create" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "杭州西湖·2日休闲游",
    "description": "船游西湖十景，品龙井茶，逛河坊街，尝杭帮菜。",
    "adultPrice": 680.00,
    "childPrice": 380.00,
    "stock": 50,
    "departureDate": "2026-08-01",
    "coverImage": "https://cdn.udon-travel.com/hangzhou.jpg",
    "status": 1
  }' | python -m json.tool
# 预期: data.name="杭州西湖·2日休闲游"，data.id 被自动生成

# 提取杭州线路ID
HZ_ID=$(curl -s -X POST "${BASE_URL}/admin/line/create" \
  -H "Content-Type: application/json" \
  -d '{"name":"杭州西湖·2日休闲游v2","description":"升级版","adultPrice":780,"childPrice":420,"stock":30,"status":1}' \
  | python -c "import sys,json; print(json.load(sys.stdin)['data']['id'])")
echo "杭州线路ID: $HZ_ID"

# 5.4 更新线路 — 修改桂林线路名称和库存
echo "========== 5.4 更新线路 =========="
curl -s -X PUT "${BASE_URL}/admin/line/update" \
  -H "Content-Type: application/json" \
  -d "{
    \"id\": \"${LINE1_ID}\",
    \"name\": \"桂林山水·3日豪华游（升级版）\",
    \"stock\": 200
  }" | python -m json.tool
# 预期: data.name 已更新，data.stock=200

# 5.5 验证更新 — 小程序列表应出现新名称
echo "========== 5.5 验证更新 =========="
curl -s "${BASE_URL}/app/line/list?keyword=豪华游" | python -m json.tool
# 预期: 能搜到改名后的桂林线路

# 5.6 下架线路 — 把桂林线路改为 status=0
echo "========== 5.6 下架桂林线路 =========="
curl -s -X PUT "${BASE_URL}/admin/line/update" \
  -H "Content-Type: application/json" \
  -d "{\"id\": \"${LINE1_ID}\", \"status\": 0}" | python -m json.tool
# 预期: data.status=0

# 5.7 验证下架 — 小程序列表看不到桂林线路了
echo "========== 5.7 验证下架后小程序看不了 =========="
curl -s "${BASE_URL}/app/line/list?page=1&pageSize=10" | python -m json.tool
# 预期: total 减少了1条

# 5.8 删除线路（杭州v2）
echo "========== 5.8 删除杭州v2线路 =========="
curl -s -X DELETE "${BASE_URL}/admin/line/delete?id=${HZ_ID}" | python -m json.tool
# 预期: data.success=true

# 5.9 重复删除同一线路 → 应报错
echo "========== 5.9 重复删除（预期报错） =========="
curl -s -X DELETE "${BASE_URL}/admin/line/delete?id=${HZ_ID}" | python -m json.tool
# 预期: 抛异常 "线路不存在"


# ========================================
# 第六步：管理端 — 订单管理
# ========================================

# 6.1 全部订单列表（应包含 Alice 和 Bob 的所有订单 + 关联线路信息）
echo "========== 6.1 全部订单 =========="
curl -s "${BASE_URL}/admin/order/list?page=1&pageSize=10" | python -m json.tool
# 预期: total>=3，每条含 travelLine.name

# 6.2 按状态筛选
echo "========== 6.2 只看待支付订单 =========="
curl -s "${BASE_URL}/admin/order/list?page=1&pageSize=10&status=0" | python -m json.tool

# 6.3 按订单号精确查找
echo "========== 6.3 按订单号查找 =========="
curl -s "${BASE_URL}/admin/order/list?page=1&pageSize=10&orderNo=${ORDER1_NO}" | python -m json.tool
# 预期: total=1


# ========================================
# 第七步：端到端一镜到底（单条命令粘贴即跑）
# ========================================

# 将以下整段粘贴到 bash，无需手动干预：
# ----- 剪切开始 -----
cat <<'RUN' | bash
BASE="http://127.0.0.1:7001"
PASS="012225"
DB="udon_travel"

# 1. 插数据
mysql -u root -p${PASS} ${DB} -e "INSERT INTO user (id,openid,nickname,avatar,is_admin,create_time) VALUES (UUID(),'wx_e2e_test','E2E测试用户','',0,NOW())" 2>/dev/null
mysql -u root -p${PASS} ${DB} -e "INSERT INTO travel_line (id,name,adult_price,child_price,stock,status,create_time,update_time) VALUES (UUID(),'E2E测试线路',999.00,599.00,10,1,NOW(),NOW())" 2>/dev/null

# 2. 取回UUID
LID=$(mysql -u root -p${PASS} -N -e "SELECT id FROM ${DB}.travel_line WHERE name='E2E测试线路' LIMIT 1")
UID=$(mysql -u root -p${PASS} -N -e "SELECT id FROM ${DB}.user WHERE openid='wx_e2e_test' LIMIT 1")
echo "线路: $LID"
echo "用户: $UID"

# 3. 查列表
echo "--- 线路列表 ---"
curl -s "${BASE}/app/line/list?page=1&pageSize=5" | python -m json.tool

# 4. 下单
echo "--- 创建订单 ---"
curl -s -X POST "${BASE}/app/order/create" -H "Content-Type: application/json" \
  -d "{\"lineId\":\"${LID}\",\"userId\":\"${UID}\",\"ticketType\":1,\"quantity\":2,\"contactName\":\"E2E\",\"contactPhone\":\"13800001111\"}" | python -m json.tool

# 5. 查我的订单
echo "--- 我的订单 ---"
curl -s "${BASE}/app/order/my?userId=${UID}&page=1&pageSize=5" | python -m json.tool

# 6. 验证库存扣减
REMAIN=$(mysql -u root -p${PASS} -N -e "SELECT stock FROM ${DB}.travel_line WHERE id='${LID}'")
echo "剩余库存: ${REMAIN} (预期: 8)"

# 7. 清理
mysql -u root -p${PASS} ${DB} -e "DELETE FROM \`order\` WHERE line_id='${LID}'" 2>/dev/null
mysql -u root -p${PASS} ${DB} -e "DELETE FROM travel_line WHERE id='${LID}'" 2>/dev/null
mysql -u root -p${PASS} ${DB} -e "DELETE FROM user WHERE openid='wx_e2e_test'" 2>/dev/null
echo "--- E2E 测试完成 ---"
RUN
# ----- 剪切结束 -----
