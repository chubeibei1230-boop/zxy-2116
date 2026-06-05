const ROLES = {
  DISPATCHER: 'dispatcher',
  DRIVER: 'driver',
  FINANCE: 'finance',
};

const DRIVERS = [
  { id: 'd1', name: '张伟' },
  { id: 'd2', name: '李明' },
  { id: 'd3', name: '王芳' },
  { id: 'd4', name: '赵刚' },
  { id: 'd5', name: '刘洋' },
];

const ROUTES = [
  '机场→市区酒店',
  '火车站→会议中心',
  '酒店→景区',
  '市区→高铁站',
  '机场→度假村',
  '会议中心→酒店',
  '景区→机场',
  '酒店→火车站',
];

function generateMockData() {
  const data = [];
  const today = new Date();
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() + dayOffset);
    const dateStr = date.toISOString().split('T')[0];
    for (let i = 0; i < 3; i++) {
      const driver = DRIVERS[i % DRIVERS.length];
      const startHour = 7 + i * 4;
      const endHour = startHour + 2;
      data.push({
        id: `${dateStr}-${driver.id}-${i}`,
        date: dateStr,
        driverId: driver.id,
        driverName: driver.name,
        timeStart: `${String(startHour).padStart(2, '0')}:00`,
        timeEnd: `${String(endHour).padStart(2, '0')}:00`,
        route: ROUTES[(dayOffset + i) % ROUTES.length],
        passengers: 2 + Math.floor(Math.random() * 5),
        expense: dayOffset % 3 === 2 ? '' : (80 + Math.floor(Math.random() * 200)),
        expenseNote: dayOffset % 3 === 2 ? '' : ['油费', '过路费', '停车费', '餐补'][Math.floor(Math.random() * 4)],
        status: ['待确认', '已确认', '已完成'][Math.floor(Math.random() * 3)],
      });
    }
  }
  return data;
}

const INITIAL_DATA = generateMockData();

const COLUMNS = [
  { key: 'date', label: '日期', editable: false, width: 110 },
  { key: 'driverName', label: '司机', editable: false, width: 80 },
  { key: 'timeStart', label: '开始时间', editable: true, width: 100 },
  { key: 'timeEnd', label: '结束时间', editable: true, width: 100 },
  { key: 'route', label: '路线', editable: true, width: 200 },
  { key: 'passengers', label: '乘员数', editable: true, width: 80 },
  { key: 'expense', label: '费用(元)', editable: true, width: 100 },
  { key: 'expenseNote', label: '费用备注', editable: true, width: 160 },
  { key: 'status', label: '状态', editable: false, width: 90 },
];

const MAX_ROUTE_LENGTH = 30;

export { ROLES, DRIVERS, ROUTES, INITIAL_DATA, COLUMNS, MAX_ROUTE_LENGTH };
