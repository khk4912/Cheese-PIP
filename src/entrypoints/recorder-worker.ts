export default defineUnlistedScript(() => {
  self.addEventListener('message', ({ data, ports }) => {
    console.log(data, ports)
  })
})
