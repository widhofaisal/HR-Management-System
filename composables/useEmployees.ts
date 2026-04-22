import type { EmployeeFormData } from '~/types/employee'

export function useEmployees() {
  const { show: showToast } = useToast()

  async function fetchEmployees(params: { search?: string; category?: string; teamLeaderId?: number } = {}) {
    return $fetch('/api/employees', { query: params })
  }

  async function addEmployee(data: EmployeeFormData) {
    const result = await $fetch('/api/employees', {
      method: 'POST',
      body: {
        nik:            data.nik,
        nama:           data.nama,
        departemen:     data.departemen,
        posisi:         data.posisi,
        email:          data.email,
        mulaiProbation: data.mulaiProbation,
      },
    })
    showToast('Karyawan baru berhasil ditambahkan!', 'success')
    return result
  }

  async function deleteEmployee(id: number) {
    await $fetch(`/api/employees/${id}`, { method: 'DELETE' })
    showToast('Data karyawan berhasil dihapus', 'success')
  }

  async function updateEmployee(id: number, data: Record<string, unknown>) {
    const result = await $fetch(`/api/employees/${id}`, { method: 'PUT', body: data })
    showToast('Data karyawan berhasil diupdate', 'success')
    return result
  }

  return { fetchEmployees, addEmployee, deleteEmployee, updateEmployee }
}
