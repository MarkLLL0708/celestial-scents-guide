import React from 'react'
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  ticket?: string
  name?: string
  email?: string
  topic?: string
  message?: string
  aiAnswer?: string
  needsReply?: boolean
}

const ContactAlert = ({ ticket, name, email, topic, message, aiAnswer, needsReply }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`New message from ${name ?? 'a customer'}${needsReply ? ' — needs your reply' : ''}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>TUVI12</Text>
        <Heading style={h1}>{needsReply ? 'A customer needs your reply' : 'New Contact Us message'}</Heading>
        <Text style={meta}>Ticket #{ticket ?? '—'} · Topic: {topic ?? '—'}</Text>
        <Text style={meta}>From: {name ?? '—'} ({email ?? '—'})</Text>
        <Hr style={hr} />
        <Text style={label}>Customer message</Text>
        <Text style={body}>{message ?? ''}</Text>
        <Text style={label}>Answer shown on the website</Text>
        <Text style={answer}>{aiAnswer ?? ''}</Text>
        <Hr style={hr} />
        <Text style={foot}>Press Reply to answer the customer directly.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ContactAlert,
  to: 'marklyy0708@gmail.com',
  subject: (d: Record<string, any>) => `${d.needsReply ? '[Needs reply] ' : ''}Tuvi12 ticket #${d.ticket ?? ''} — ${d.name ?? 'customer'}`,
  displayName: 'Contact Us alert (owner)',
  previewData: { ticket: 'A1B2C3', name: 'Lan', email: 'lan@example.com', topic: 'payment', message: 'I paid but my reading is still locked.', aiAnswer: 'Hi Lan, our team will check and reply by email.', needsReply: true },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Georgia, serif' }
const container = { padding: '28px 26px', maxWidth: '560px' }
const brand = { color: '#a8782f', fontSize: '12px', letterSpacing: '3px', margin: '0 0 8px' }
const h1 = { color: '#1f1a14', fontSize: '22px', margin: '0 0 12px' }
const meta = { color: '#5c5348', fontSize: '14px', margin: '2px 0' }
const hr = { borderColor: '#e6dccb', margin: '18px 0' }
const label = { color: '#a8782f', fontSize: '12px', textTransform: 'uppercase' as const, letterSpacing: '1px', margin: '12px 0 4px' }
const body = { color: '#1f1a14', fontSize: '15px', lineHeight: '1.6', whiteSpace: 'pre-line' as const }
const answer = { color: '#5c5348', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-line' as const }
const foot = { color: '#8a7f70', fontSize: '12px' }
