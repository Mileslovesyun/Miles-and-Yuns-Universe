// Expose the live Three scene only inside the diagnostic browser.
export async function instrument(p) {
  await p.route('**/assets/index-*.js', async (route) => {
    const response = await route.fetch()
    const source = await response.text()
    const names = source.match(
      /(\w+)=new \w+\(\{canvas:\w+,antialias:!0\}\).*?\{scene:(\w+),update:(\w+),loadCastle:/s,
    )
    const house = source.match(/\.dataset.room=(\w+)\.room/)
    if (!names || !house) throw Error('Unable to identify scene bindings')
    const body = source.replace(
      /(\w+)\.rotation.order=`YXZ`/,
      'window.audit={scene:' +
        names[2] +
        ',update:' +
        names[3] +
        ',renderer:' +
        names[1] +
        ',house:()=>' +
        house[1] +
        ',camera:$1},$&',
    )
    await route.fulfill({ response, body })
  })
}
