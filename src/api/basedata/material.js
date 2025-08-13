import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdMaterial/page',
    method: 'get',
    params: params
  })
}

// export function pageWithTemp(params) {
//   return request({
//     url: 'BdMaterial/pageWithTemp',
//     method: 'get',
//     params: params
//   })
// }

export function list(params) {
  return request({
    url: 'BdMaterial/list',
    method: 'get',
    params: params
  })
}

export function listMtrlNum(params) {
  return request({
    url: 'BdMaterial/listMtrlNum',
    method: 'get',
    params: params
  })
}

export function detailMtrlNum(params) {
  return request({
    url: 'BdMaterial/detailMtrlNum',
    method: 'get',
    params: params
  })
}

export function add(data) {
  return request({
    url: 'BdMaterial/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdMaterial/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdMaterial/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdMaterial/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdMaterial/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: 'BdMaterial/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(ids) {
  return request({
    url: 'BdMaterial/batchSubmitByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function doAction(data) {
  return request({
    url: 'BdMaterial/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: 'BdMaterial/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: 'BdMaterial/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(ids) {
  return request({
    url: 'BdMaterial/batchUnAuditByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function listColor(params) {
  return request({
    url: 'BdMaterial/listColor',
    method: 'get',
    params: params
  })
}

export function listSpecification(params) {
  return request({
    url: 'BdMaterial/listSpecification',
    method: 'get',
    params: params
  })
}

export function listSupplier(params) {
  return request({
    url: 'BdMaterial/listSupplier',
    method: 'get',
    params: params
  })
}


export function saveFin(data) {
  return request({
    url: 'BdMaterial/saveFin',
    method: 'post',
    data
  })
}

export function delFin(id) {
  return request({
    url: 'BdMaterial/delFin/' + id,
    method: 'delete'
  })
}

export function delByIdsFin(ids) {
  return request({
    url: 'BdMaterial/delByIdsFin',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detailFin(id) {
  return request({
    url: 'BdMaterial/detailFin/' + id,
    method: 'get'
  })
}

export function submitFin(id) {
  return request({
    url: 'BdMaterial/submitFin/' + id,
    method: 'put'
  })
}

export function batchSubmitByIdsFin(ids) {
  return request({
    url: 'BdMaterial/batchSubmitByIdsFin',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function doActionFin(data) {
  return request({
    url: 'BdMaterial/doActionFin',
    method: 'post',
    data: data
  })
}

export function batchDoActionFin(data) {
  return request({
    url: 'BdMaterial/batchDoActionFin',
    method: 'post',
    data: data
  })
}

export function unAuditFin(id) {
  return request({
    url: 'BdMaterial/unAuditFin/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIdsFin(ids) {
  return request({
    url: 'BdMaterial/batchUnAuditByIdsFin',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function pageFin(params) {
  return request({
    url: 'BdMaterial/pageFin',
    method: 'get',
    params: params
  })
}

export function listFin(params) {
  return request({
    url: 'BdMaterial/listFin',
    method: 'get',
    params: params
  })
}

export function getRawsFin(data) {
  return request({
    url: 'BdMaterial/getRawsFin',
    method: 'put',
    data
  })
}

export function listForSelect(params) {
  return request({
    url: 'BdMaterial/listForSelect',
    method: 'get',
    params: params
  })
}

export function delByIds(ids) {
  return request({
    url: 'BdMaterial/delByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}


export function updateProcessPrice(id) {
  return request({
    url: 'BdMaterial/updateProcessPrice/' + id,
    method: 'post'
  })
}