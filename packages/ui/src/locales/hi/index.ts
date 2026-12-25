import account from '#pages/locales/hi/account'
import activity from '#pages/locales/hi/activity'
import task from '#pages/locales/hi/annual-planning-task'
import asset from '#pages/locales/hi/asset'
import assetInventory from '#pages/locales/hi/asset-inventory'
import budgetSource from '#pages/locales/hi/budget-source'
import dashboard from '#pages/locales/hi/dashboard'
import dashboardAnnualCommitmentVsRealization from '#pages/locales/hi/dashboard/dashboard-annual-commitment-vs-realization'
import dashboardAssetOwnershipInventory from '#pages/locales/hi/dashboard/dashboard-asset-ownership-inventory'
import dashboardColdStorageCapacity from '#pages/locales/hi/dashboard/dashboard-cold-storage-capacity'
import dashboardDiscard from '#pages/locales/hi/dashboard/dashboard-discard'
import dashboardDownload from '#pages/locales/hi/dashboard/dashboard-download-file'
import dashboardInventory from '#pages/locales/hi/dashboard/dashboard-inventory'
import dashboardInventoryOverview from '#pages/locales/hi/dashboard/dashboard-inventory-overview'
import dashboardMicroplanning from '#pages/locales/hi/dashboard/dashboard-microplanning'
import dashboardOrder from '#pages/locales/hi/dashboard/dashboard-order'
import dashboardReport from '#pages/locales/hi/dashboard/dashboard-report'
import dashboardStock from '#pages/locales/hi/dashboard/dashboard-stock'
import dashboardStockTaking from '#pages/locales/hi/dashboard/dashboard-stock-taking'
import dashboardAssetTemperatureMonitoring from '#pages/locales/hi/dashboard/dashboard-temperature-monitoring'
import dashboardMonitoringTransactions from '#pages/locales/hi/dashboard/dashboard-transaction-monitoring'
import entity from '#pages/locales/hi/entity'
import entityMaterialBulk from '#pages/locales/hi/entity-material-bulk'
import forgot from '#pages/locales/hi/forgot-password'
import population from '#pages/locales/hi/global-settings/population'
import stock from '#pages/locales/hi/inventory/stock'
import login from '#pages/locales/hi/login'
import manufacturer from '#pages/locales/hi/manufacturer'
import material from '#pages/locales/hi/material'
import materialVolume from '#pages/locales/hi/material-volume-management'
import order from '#pages/locales/hi/order'
import orderCreate from '#pages/locales/hi/order/OrderCreate'
import orderCentralDistribution from '#pages/locales/hi/order/OrderCreateCentralDistribution'
import orderDistribution from '#pages/locales/hi/order/OrderCreateDistribution'
import orderCreateRelocation from '#pages/locales/hi/order/OrderCreateRelocation'
import orderCreateReturn from '#pages/locales/hi/order/OrderCreateReturn'
import orderDetail from '#pages/locales/hi/order/OrderDetail'
import orderList from '#pages/locales/hi/order/OrderList'
import periodOfStockTaking from '#pages/locales/hi/period-of-stock-taking'
import program from '#pages/locales/hi/program'
import programPlan from '#pages/locales/hi/program-plan'
import reconciliation from '#pages/locales/hi/reconciliation'
import reconciliationDetail from '#pages/locales/hi/reconciliation/ReconciliationDetail'
import reconciliationReport from '#pages/locales/hi/report/reconciliation'
import stockBook from '#pages/locales/hi/report/stock-book'
import userActivity from '#pages/locales/hi/report/user-activity'
import stockOpname from '#pages/locales/hi/stock-opname'
import user from '#pages/locales/hi/user'

import navbar from '../../components/navbar/locales/hi.json'
import annualCommitmentDetail from '../../pages/annual-commitment/detail/locales/hi.json'
import annualCommitmentForm from '../../pages/annual-commitment/form/locales/hi.json'
import annualCommitmentList from '../../pages/annual-commitment/list/locales/hi.json'
import annualPlanningProcess from '../../pages/annual-planning-process/locales/hi.json'
import annualPlanningSubstitution from '../../pages/annual-planning-substitution/locales/hi.json'
import annualPlanningTargetGroup from '../../pages/annual-planning-target-group/locales/hi.json'
import assetManagements from '../../pages/asset-managements/locales/hi.json'
import monitoringDeviceInventory from '../../pages/asset-managements/monitoring-device-inventory/locales/hi.json'
import monitoringDeviceInventoryDetail from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryDetail/locales/hi.json'
import monitoringDeviceInventoryForm from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryForm/locales/hi.json'
import monitoringDeviceInventoryList from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryList/locales/hi.json'
import storageTemperatureMonitoring from '../../pages/asset-managements/storage-temperature-monitoring/locales/hi.json'
import storageTemperatureMonitoringDetail from '../../pages/asset-managements/storage-temperature-monitoring/StorageTemperatureMonitoringDetail/locales/hi.json'
import storageTemperatureMonitoringList from '../../pages/asset-managements/storage-temperature-monitoring/StorageTemperatureMonitoringList/locales/hi.json'
import assetType from '../../pages/asset-type/locales/hi.json'
import assetVendor from '../../pages/asset-vendor/locales/hi.json'
import auditTrail from '../../pages/audit-trail/locales/hi.json'
import coldStorageCapacity from '../../pages/cold-storage-capacity/locales/hi.json'
import exportHistory from '../../pages/export-history/locales/hi.json'
import programGlobalSettings from '../../pages/global-settings/program/locales/hi.json'
import modelAsset from '../../pages/model-asset-management/locales/hi.json'
import notification from '../../pages/notification/locales/hi.json'
import disposalList from '../../pages/disposal/list-disposal/locales/hi.json'
import distributionDisposal from '../../pages/disposal/distribution-disposal/locales/hi.json'
import selfDisposal from '../../pages/self-disposal/locales/hi.json'
import disposalInstruction from '../../pages/disposal-instruction/locales/hi.json'
import disposalInstructionList from '../../pages/disposal-instruction/DisposalInstructionList/locales/hi.json'
import disposalInstructionCreate from '../../pages/disposal-instruction/DisposalInstructionCreate/locales/hi.json'
import disposalInstructionDetail from '../../pages/disposal-instruction/DisposalInstructionDetail/locales/hi.json'
import pqs from '../../pages/pqs/locales/hi.json'
import programPlanMaterialRatio from '../../pages/program-plan-material-ratio/locales/hi.json'
import protocol from '../../pages/protocol/locales/hi.json'
import lplpo from '../../pages/report/lplpo/locales/hi.json'
import stockOpnameCreate from '../../pages/stock-opname/create/locales/hi.json'
import transaction from '../../pages/transaction/locales/hi.json'
import transactionCreate from '../../pages/transaction/TransactionCreate/locales/hi.json'
import transactionCreateAddStock from '../../pages/transaction/TransactionCreate/TransactionAddStock/locales/hi.json'
import transactionCreateConsumption from '../../pages/transaction/TransactionCreate/TransactionConsumption/locales/hi.json'
import transactionList from '../../pages/transaction/TransactionList/locales/hi.json'
import common from './common.json'

export default {
  account,
  annualCommitmentDetail,
  annualCommitmentForm,
  annualCommitmentList,
  annualPlanningTargetGroup,
  annualPlanningSubstitution,
  annualPlanningProcess,
  asset,
  assetType,
  assetInventory,
  assetVendor,
  common,
  activity,
  manufacturer,
  user,
  entity,
  material,
  materialVolume,
  navbar,
  login,
  budgetSource,
  pqs,
  entityMaterialBulk,
  forgot,
  order,
  orderList,
  orderDetail,
  orderCreate,
  orderCreateRelocation,
  orderDistribution,
  orderCreateReturn,
  orderCentralDistribution,
  periodOfStockTaking,
  program,
  programPlan,
  programPlanMaterialRatio,
  stock,
  stockOpname,
  transaction,
  transactionCreate,
  transactionList,
  transactionCreateAddStock,
  stockOpnameCreate,
  reconciliation,
  reconciliationDetail,
  reconciliationReport,
  transactionCreateConsumption,
  programGlobalSettings,
  notification,
  disposalList,
  distributionDisposal,
  selfDisposal,
  disposalInstruction,
  disposalInstructionList,
  disposalInstructionCreate,
  disposalInstructionDetail,
  dashboard,
  dashboardDownload,
  dashboardMicroplanning,
  dashboardMonitoringTransactions,
  dashboardAssetOwnershipInventory,
  dashboardAssetTemperatureMonitoring,
  dashboardStock,
  dashboardStockTaking,
  dashboardOrder,
  dashboardInventory,
  dashboardDiscard,
  dashboardReport,
  dashboardInventoryOverview,
  dashboardAnnualCommitmentVsRealization,
  dashboardColdStorageCapacity,
  assetManagements,
  modelAsset,
  userActivity,
  stockBook,
  exportHistory,
  monitoringDeviceInventory,
  monitoringDeviceInventoryDetail,
  monitoringDeviceInventoryForm,
  monitoringDeviceInventoryList,
  storageTemperatureMonitoring,
  storageTemperatureMonitoringDetail,
  storageTemperatureMonitoringList,
  protocol,
  coldStorageCapacity,
  population,
  task,
  lplpo,
  auditTrail,
}
