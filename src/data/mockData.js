const ROLES = {
  DISPATCHER: 'dispatcher',
  DRIVER: 'driver',
  FINANCE: 'finance',
};

const CHANGE_REQUEST_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

const BOOKING_EFFECTIVE_STATUS = {
  NORMAL: 'normal',
  CHANGE_PENDING: 'change_pending',
  CHANGE_REJECTED: 'change_rejected',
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
      const baseRecord = {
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
        changeRequest: null,
        changeNote: '',
      };

      if (dayOffset === 1 && i === 0) {
        baseRecord.changeRequest = {
          id: `cr-${baseRecord.id}`,
          requestedAt: new Date().toISOString(),
          requestedBy: driver.id,
          requestedByName: driver.name,
          changes: {
            timeStart: '10:00',
            timeEnd: '12:00',
            passengers: 4,
            note: '客户要求延后出发时间并增加乘员',
          },
          status: CHANGE_REQUEST_STATUS.PENDING,
          reviewedAt: null,
          reviewedBy: null,
          reviewedByName: null,
          rejectReason: null,
        };
      }

      if (dayOffset === 2 && i === 1) {
        baseRecord.changeRequest = {
          id: `cr-${baseRecord.id}`,
          requestedAt: new Date(Date.now() - 86400000).toISOString(),
          requestedBy: driver.id,
          requestedByName: driver.name,
          changes: {
            timeStart: '09:00',
            timeEnd: '11:00',
            passengers: null,
            note: '提前出发避开早高峰',
          },
          status: CHANGE_REQUEST_STATUS.REJECTED,
          reviewedAt: new Date(Date.now() - 43200000).toISOString(),
          reviewedBy: 'dispatcher',
          reviewedByName: '调度员',
          rejectReason: '该时段已有其他预约安排，无法调整',
        };
      }

      if (dayOffset === 3 && i === 0) {
        baseRecord.timeStart = '08:30';
        baseRecord.timeEnd = '10:30';
        baseRecord.passengers = 5;
        baseRecord.changeNote = '客户临时调整时间并增加2人';
        baseRecord.changeRequest = {
          id: `cr-${baseRecord.id}`,
          requestedAt: new Date(Date.now() - 172800000).toISOString(),
          requestedBy: driver.id,
          requestedByName: driver.name,
          changes: {
            timeStart: '08:30',
            timeEnd: '10:30',
            passengers: 5,
            note: '客户临时调整时间并增加2人',
          },
          status: CHANGE_REQUEST_STATUS.APPROVED,
          reviewedAt: new Date(Date.now() - 129600000).toISOString(),
          reviewedBy: 'dispatcher',
          reviewedByName: '调度员',
          rejectReason: null,
        };
      }

      data.push(baseRecord);
    }
  }
  return data;
}

const INITIAL_DATA = generateMockData();

const COLUMNS = [
  { key: 'date', label: '日期', editable: true, width: 110 },
  { key: 'driverName', label: '司机', editable: true, width: 80 },
  { key: 'timeStart', label: '开始时间', editable: true, width: 100 },
  { key: 'timeEnd', label: '结束时间', editable: true, width: 100 },
  { key: 'route', label: '路线', editable: true, width: 200 },
  { key: 'passengers', label: '乘员数', editable: true, width: 80 },
  { key: 'expense', label: '费用(元)', editable: true, width: 100 },
  { key: 'expenseNote', label: '费用备注', editable: true, width: 160 },
  { key: 'changeNote', label: '变更备注', editable: false, width: 200 },
  { key: 'status', label: '状态', editable: true, width: 110 },
];

const MAX_ROUTE_LENGTH = 30;

export { ROLES, DRIVERS, ROUTES, INITIAL_DATA, COLUMNS, MAX_ROUTE_LENGTH, CHANGE_REQUEST_STATUS, BOOKING_EFFECTIVE_STATUS };
