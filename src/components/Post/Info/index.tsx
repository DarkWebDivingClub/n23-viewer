import { Container, Text } from '@nextui-org/react';
import dayjs from 'dayjs';
import React from 'react';
import { RxCalendar, RxClock } from 'react-icons/rx';
import readingTime from 'reading-time';

type Props = {
  id: string;
  author: string;
  date: number;
  content: string;
};

const Info = ({ id, author, date, content }: Props) => {
  const stats = readingTime(content);

  return (
    <Container css={{ padding: 0, margin: 0 }}>
      <Container css={{ d: 'flex', gap: 10, padding: 0, margin: 0 }}>
        <Container css={{ d: 'flex' }}>
          <RxCalendar /> &nbsp;
          <Text color="#d1d1d1" size={12}>
            {dayjs.unix(date).format('MMM D, YYYY')}
          </Text>
        </Container>
        <Container css={{ d: 'flex' }}>
          <RxClock /> &nbsp;
          <Text color="#d1d1d1" size={10}>
            {stats.text}
          </Text>
        </Container>
      </Container>
    </Container>
  );
};

export default Info;
