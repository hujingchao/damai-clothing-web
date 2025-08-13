import request from '@/utils/request'

export function materialsReportPage(params) {
  return request({
    url: 'report/materialsReportPage',
    method: 'get',
    params: params
  })
}



export function materialsReportExport(params) {
  return request({
    url: 'report/materialsReportExport',
    method: 'get',
    responseType: 'blob',
    params: params
  })
}


export function cuttingTicketReportPage(params) {
  return request({
    url: 'report/cuttingTicketReportPage',
    method: 'get',
    params: params
  })
}

export function cuttingTicketReportExport(params) {
  return request({
    url: 'report/cuttingTicketReportExport',
    method: 'get',
    responseType: 'blob',
    params: params
  })
}
