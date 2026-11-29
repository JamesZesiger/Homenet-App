// electron-builder afterPack hook. Widevine licence servers for Disney+ and
// Netflix only serve apps whose executable castlabs EVS has VMP-signed; the
// development signature castlabs Electron ships names electron.exe, not
// homeapp.exe. CI passes the EVS account in as secrets. Builds without them
// (fork PRs, local) are left unsigned, and those services refuse to play there.
// afterPack rather than afterSign: electron-builder skips afterSign when
// nothing is code-signed, and VMP must come after any Authenticode signing.
import { execFileSync } from 'node:child_process'

export default function vmpSign({ appOutDir }) {
  const { EVS_ACCOUNT_NAME, EVS_PASSWD } = process.env
  if (!EVS_ACCOUNT_NAME || !EVS_PASSWD) {
    console.warn('Not VMP-signing: EVS_ACCOUNT_NAME or EVS_PASSWD is unset. Disney+ and Netflix will refuse to play this build.')
    return
  }
  execFileSync('python', ['-m', 'castlabs_evs.vmp', 'sign-pkg', '-A', EVS_ACCOUNT_NAME, '-P', EVS_PASSWD, appOutDir], { stdio: 'inherit' })
}
