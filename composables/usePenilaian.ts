export interface AspekPenilaian {
  kategori: string
  aspek:    string
  nilai:    number
  alasan?:  string
}

export function usePenilaian() {
  const { show: showToast } = useToast()

  async function submitPenilaian(payload: {
    employeeId:        number
    catatanTeamLeader: string
    aspeks:            AspekPenilaian[]
  }) {
    const result = await $fetch('/api/penilaian', { method: 'POST', body: payload })
    showToast('Penilaian berhasil disimpan!', 'success')
    return result
  }

  async function updateCatatanHrd(penilaianId: string | number, catatanHrd: string) {
    await $fetch(`/api/penilaian/${penilaianId}`, {
      method: 'PATCH',
      body:   { catatanHrd },
    })
    showToast('Catatan HRD berhasil disimpan', 'success')
  }

  return { submitPenilaian, updateCatatanHrd }
}
