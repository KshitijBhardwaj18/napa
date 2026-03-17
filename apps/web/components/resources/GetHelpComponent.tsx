'use client';

import { Shield, TriangleAlert, ExternalLink, Phone, CheckCircle, CircleChevronUp } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '@repo/ui/components/card';
import { Button } from '@repo/ui/components/button';

interface GetHelpComponentProps {
  showBackToTop: boolean;
}

const GetHelpComponent = ({ showBackToTop }: GetHelpComponentProps) => {
  const scrollToTop = () => {
    document.querySelector('[data-scroll-top]')?.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <div className='space-y-6 bg-card p-6 rounded-2xl relative' id='get-help'>
      {showBackToTop && (
        <div className='flex justify-center items-center absolute -top-5 left-0 w-full'>
          <Button onClick={scrollToTop}>
            <CircleChevronUp className='size-4' />
            Back to Top
          </Button>
        </div>
      )}
      {/* Header Banner */}
      <div className='flex items-center gap-3 rounded-xl bg-secondary p-6 text-primary-foreground'>
        <TriangleAlert className='size-8' />
        <div>
          <h2 className='text-xl font-bold'>Get Help</h2>
          <p className='text-sm opacity-90'>Immediate assistance and resources for financial concerns and fraud</p>
        </div>
      </div>

      {/* SAFE Program Card */}
      <Card className='p-4!'>
        <CardContent className='flex gap-4 p-0!'>
          <Shield className='size-10 shrink-0 text-secondary' />
          <div className='space-y-2'>
            <h3 className='text-2xl font-semibold'>SAFE Program</h3>
            <p className='font-medium text-secondary'>
              Financial coaching at Wayne State University&apos;s Institute of Gerontology
            </p>
            <p>
              SAFE financial coaching fights fraud through education, protecting and empowering older adults and
              caregivers who need help managing finances
            </p>
            <WebLink href='https://www.olderadultnestegg.com/for-older-adults/safe-financial-coaching/'>
              Visit Website
            </WebLink>
          </div>
        </CardContent>
      </Card>

      {/* Two Column Grid */}
      <div className='grid gap-6 md:grid-cols-2'>
        {/* Fraud & Scams */}
        <Card>
          <CardContent className='space-y-6'>
            <div className='flex items-center gap-2'>
              <TriangleAlert className='size-5 text-destructive' />
              <h3 className='text-lg font-bold'>Fraud & Scams</h3>
            </div>

            <ResourceItem
              borderColor='border-destructive'
              iconColor='text-destructive'
              title='Federal Trade Commission'
            >
              <p className='text-sm text-muted-foreground'>Report fraud and get help from the FTC</p>
              <div className='flex flex-wrap items-center gap-3 text-sm'>
                <PhoneLink href='tel:1-877-FTC-HELP' iconColor='text-destructive'>
                  1-877-FTC-HELP
                </PhoneLink>
                <WebLink href='http://reportfraud.ftc.gov/'>reportfraud.ftc.gov</WebLink>
              </div>
            </ResourceItem>

            <ResourceItem
              borderColor='border-destructive'
              iconColor='text-destructive'
              title='FBI Internet Crime Complaint Center'
            >
              <p className='text-sm text-muted-foreground'>Report internet crimes and cyber fraud to the FBI</p>
              <WebLink href='https://ic3.gov'>ic3.gov</WebLink>
            </ResourceItem>

            <ResourceItem
              borderColor='border-destructive'
              iconColor='text-destructive'
              title='AARP Fraud Watch Network'
            >
              <p className='text-sm text-muted-foreground'>Specialized fraud prevention help for seniors</p>
              <div className='flex flex-wrap items-center gap-3 text-sm'>
                <PhoneLink href='tel:1-877-908-3360' iconColor='text-destructive'>
                  1-877-908-3360
                </PhoneLink>
                <WebLink href='https://aarp.org/fraud'>aarp.org/fraud</WebLink>
              </div>
            </ResourceItem>

            <ResourceItem borderColor='border-destructive' iconColor='text-destructive' title='Identity Theft'>
              <p className='text-sm text-muted-foreground'>Report identity theft to the FTC</p>
              <WebLink href='https://identitytheft.gov/'>identityTheft/gov</WebLink>
            </ResourceItem>
          </CardContent>
        </Card>

        {/* Financial Emergencies */}
        <Card>
          <CardContent className='space-y-6'>
            <div className='flex items-center gap-2'>
              <Shield className='size-5 text-orange-500' />
              <h3 className='text-lg font-bold'>Financial Emergencies</h3>
            </div>

            <ResourceItem
              borderColor='border-orange-500'
              iconColor='text-orange-500'
              title="Your Bank's Fraud Department"
            >
              <p className='text-sm text-muted-foreground'>Contact immediately for suspicious account activity</p>
              <p className='flex items-center gap-1.5 text-sm font-medium text-orange-500'>
                <CheckCircle className='size-3.5' />
                Check you bank card or statement
              </p>
            </ResourceItem>

            <ResourceItem
              borderColor='border-orange-500'
              iconColor='text-orange-500'
              title='Credit Bureau Fraud Alert Numbers'
            >
              <div className='space-y-1 text-sm'>
                <PhoneItem
                  iconColor='text-orange-500'
                  label='Equifax:'
                  href='tel:800-525-6285'
                  number='(800) 525-6285'
                />
                <PhoneItem
                  iconColor='text-orange-500'
                  label='Experian:'
                  href='tel:888-397-3742'
                  number='(888) 397-3742'
                />
                <PhoneItem
                  iconColor='text-orange-500'
                  label='TransUnion:'
                  href='tel:800-680-7289'
                  number='(800) 680-7289'
                />
                <PhoneItem
                  iconColor='text-orange-500'
                  label='National :'
                  href='tel:800-685-1111'
                  number='(800) 685-1111'
                />
              </div>
            </ResourceItem>

            <ResourceItem
              borderColor='border-orange-500'
              iconColor='text-orange-500'
              title='National Elder Fraud Hotline'
            >
              <p className='text-sm text-muted-foreground'>Support for seniors experiencing financial abuse</p>
              <PhoneLink href='tel:1-833-372-8311' iconColor='text-orange-500'>
                1-833-FRAUD-11 (1-833-372-8311)
              </PhoneLink>
            </ResourceItem>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const ResourceItem = ({
  borderColor,
  title,
  children,
}: {
  borderColor: string;
  iconColor: string;
  title: string;
  children: React.ReactNode;
}) => (
  <div className={`space-y-1 border-l-4 pl-3 ${borderColor}`}>
    <h4 className='font-semibold'>{title}</h4>
    {children}
  </div>
);

const PhoneLink = ({ href, iconColor, children }: { href: string; iconColor: string; children: React.ReactNode }) => (
  <Link href={href} className={`flex items-center gap-1.5 text-sm font-medium ${iconColor} hover:underline`}>
    <Phone className='size-3.5' />
    {children}
  </Link>
);

const WebLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link
    href={href}
    target='_blank'
    rel='noopener noreferrer'
    className='flex items-center gap-1.5 text-sm font-medium text-secondary hover:underline'
  >
    <ExternalLink className='size-3.5' />
    {children}
  </Link>
);

const PhoneItem = ({
  iconColor,
  label,
  href,
  number,
}: {
  iconColor: string;
  label: string;
  href: string;
  number: string;
}) => (
  <div className='flex items-center gap-2'>
    <Phone className={`size-3.5 ${iconColor}`} />
    <span className='font-medium'>{label}</span>
    <Link href={href} className='hover:underline'>
      {number}
    </Link>
  </div>
);

export default GetHelpComponent;
