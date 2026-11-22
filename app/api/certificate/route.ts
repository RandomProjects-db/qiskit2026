import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Uses the service role key (server-side only) to query the private cert map
// and generate a signed download URL.
// Client is created per-request so env vars are read at runtime, not build time.
function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

const BUCKET = 'Certificates'
const SIGNED_URL_EXPIRY = 3600 // 1 hour

export async function POST(req: NextRequest) {
  const supabase = getSupabase()
  try {
    const body = await req.json()
    const { email, ...survey } = body as Record<string, unknown>

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // 1. Look up the cert for this email
    const { data: certRow, error: certErr } = await supabase
      .from('certificate_map')
      .select('cert_path, full_name')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (certErr) throw certErr

    // 2. Save the survey response (regardless of whether a cert was found)
    const { error: insertErr } = await supabase.from('survey_responses').insert({
      email: normalizedEmail,
      ...survey,
    })

    if (insertErr) {
      // Log but don't block the response — the cert download still works
      console.error('survey insert error:', insertErr.message)
    }

    // 3. If no cert, return a helpful message
    if (!certRow) {
      return NextResponse.json(
        {
          error: 'no_cert',
          message:
            "We couldn't find a certificate for that email address. " +
            'Please contact us at fallfest@aggies.ncat.edu and we will help you.',
        },
        { status: 404 },
      )
    }

    // 4. Generate a signed URL for the private bucket
    const { data: signed, error: signErr } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(certRow.cert_path, SIGNED_URL_EXPIRY, {
        download: certRow.cert_path,
      })

    if (signErr) throw signErr

    return NextResponse.json({
      url: signed.signedUrl,
      name: certRow.full_name,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error'
    console.error('certificate API error:', message)
    return NextResponse.json({ error: 'server_error', message }, { status: 500 })
  }
}
